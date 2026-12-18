import { test ,expect } from './fixtures';
import {seConnecter} from "./helpers/Auth"

test.describe('Catalogue', () => {
  // CATALOGUE — recherche sur les nouveaux produits.
  test('rechercher Gourde Trace Viewer dans le catalogue', async ({ authenticatedPage }) => {
  await seConnecter(authenticatedPage)

  await authenticatedPage.getByLabel('Rechercher un produit').fill('Gourde Trace Viewer');

  const produits = authenticatedPage.locator('#catalogGrid article');
  await expect(produits).toHaveCount(1);
  await expect(produits.getByRole('heading', { name: 'Gourde Trace Viewer' })).toBeVisible();
});
// CATALOGUE — état vide après une recherche sans résultat.
test('afficher aucun résultat pour une recherche inexistante', async ({ authenticatedPage }) => {
  await seConnecter(authenticatedPage)

  await authenticatedPage.getByLabel('Rechercher un produit').fill('produit qui n existe pas');

  await expect(authenticatedPage.locator('#catalogGrid article')).toHaveCount(0);
  await expect(authenticatedPage.getByText('Aucun produit ne correspond à votre recherche.', { exact: true })).toBeVisible();
});
// CATALOGUE — assertion JS volontairement moins robuste qu'une assertion Web auto-retry.
test('trier le catalogue par prix croissant', async ({ authenticatedPage }) => {
  await seConnecter(authenticatedPage)

  await authenticatedPage.getByLabel('Ordre du catalogue').selectOption('price-asc');

  // Faiblesse pédagogique : on récupère une valeur puis on fait une assertion JS immédiate.
  const premierNom = await authenticatedPage.locator('.catalog-card h3').first().textContent();
  expect(premierNom).toBe('Chaussettes Pair Programming');
});
test('parcourir le catalogue et ajouter deux Souris Click au panier', async ({ authenticatedPage }) => {
  await seConnecter(authenticatedPage)

  await authenticatedPage.waitForTimeout(300);

  const cartes = authenticatedPage.locator('.catalog-card');
  const quatriemeCarte = cartes.nth(3);
  await quatriemeCarte.locator('.view-product').click();

  const dialogue = authenticatedPage.locator('#productDialog');
  await dialogue.locator('#productQuantity').fill('2');
  await dialogue.locator('#productDialogAddBtn').click();

  await authenticatedPage.getByRole('button', { name: /^Panier/ }).click();

  // L'assertion passe, mais elle vérifie une grosse zone au lieu d'exprimer précisément le besoin.
  await expect(authenticatedPage.locator('#cartView')).toContainText('Souris Click');
  await expect(authenticatedPage.locator('#cartView')).toContainText('Total : 59,80 €');
});
test('filtrer le catalogue par catégorie Bureau', async ({ authenticatedPage }) => {
  await seConnecter(authenticatedPage)

  await authenticatedPage.getByRole('button', { name: 'Bureau', exact: true }).click();

  const produitsBureau = authenticatedPage.locator('#catalogGrid article');
  // BUG VOLONTAIRE POUR LE CHAPITRE III
// Le catalogue contient réellement 4 produits Bureau, mais ce test en attend 3.
  // Mauvaise valeur attendue volontaire : il y a 4 cartes Bureau dans le HTML réel.
  await expect.soft(produitsBureau).toHaveCount(4);

  // Cette vérification est quand même exécutée après l'échec soft.
  await expect(authenticatedPage.locator('#catalogCount')).toHaveText('4 produits');
  await expect(authenticatedPage.getByRole('heading', { name: 'Clavier Mechanical Test' })).toBeVisible();
});

});