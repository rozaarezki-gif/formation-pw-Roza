import { test ,expect,Page } from '@playwright/test'
import {seConnecter} from "./helpers/Auth"

test.describe('Commande / livraison', () => {
    // COMMANDE — utilisation du code promo réellement prévu par la boutique.
  test('appliquer le code promo TEST10 au panier', async ({ page }) => {
    await seConnecter(page)

    await page.getByRole('button', { name: 'Ajouter Gourde Trace Viewer au panier' }).click();
    await page.getByRole('button', { name: 'Panier 1' }).click();

    await page.getByLabel('Code promo').fill('TEST10');
    await page.getByRole('button', { name: 'Appliquer' }).click();

    await expect(page.locator('#promoStatus')).toContainText('Code TEST10 appliqué : -10 %.');
    await expect(page.locator('#cartView')).toContainText('Total : 16,11 €');
  });
  // LIVRAISON — le mode Standard est gratuit par défaut.
  // test('conserver le total avec la livraison Standard', async ({ page }) => {
  //   await seConnecter(page)
  //   await page.getByRole('button', { name: 'Ajouter Chaussettes Pair Programming au panier' }).click();
  //   await page.getByRole('button', { name: 'Panier 1' }).click();
  //   await expect(page.getByRole('radio', { name: /Standard/ })).toBeChecked();

  //   await expect(page.locator('#cartView')).toContainText('Total : 12,90 €');
  // });
  // LIVRAISON — Express doit réellement ajouter 4,90 €.
  test('ajouter les frais de livraison Express au total', async ({ page }) => {
    await seConnecter(page)
    await page.getByRole('button', { name: 'Ajouter Chaussettes Pair Programming au panier' }).click();
    await page.getByRole('button', { name: 'Panier 1' }).click();
    await page.getByRole('radio', { name: /Express/ }).check();

    await expect(page.getByRole('radio', { name: /Express/ })).toBeChecked();
    await expect(page.locator('#cartView')).toContainText('Total : 17,80 €');
  });
  // COMMANDE — parcours complet de checkout simulé.
  test('valider une commande avec une adresse complète', async ({ page }) => {
    await test.step("se connecter",async() => {
    await seConnecter(page)
    })
    await test.step("Ajouter produit au panier",async() => {
    await page.getByRole('button', { name: 'Ajouter Carnet Bug Report au panier' }).click();
    await page.getByRole('button', { name: 'Panier 1' }).click();
    await page.getByRole('button', { name: 'Passer la commande' }).click();
  })
   await test.step("Valider la commande",async() => {
    const dialogue = page.getByRole('dialog', { name: 'Finaliser la commande' });
    await dialogue.getByLabel('Nom du destinataire').fill('Stagiaire Playwright');
    await dialogue.getByLabel('Adresse de livraison').fill('12 rue des Tests');
    await dialogue.getByLabel('Ville').fill('Valence');
    await dialogue.getByRole('button', { name: 'Confirmer la commande' }).click();
    await expect(page.getByText('Commande validée. Merci !', { exact: true })).toBeVisible();
    await expect(page.locator('#cartTotal')).toHaveText('0,00 €');
    
  })

  });
})