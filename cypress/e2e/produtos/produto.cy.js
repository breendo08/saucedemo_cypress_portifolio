/// <reference types="cypress" />

describe('Inventário de Produtos', () => {

  const login = (username = 'standard_user', password = 'secret_sauce') => {
    cy.visit('https://www.saucedemo.com/');
    cy.get('#user-name').type(username);
    cy.get('#password').type(password);
    cy.get('#login-button').click();
  };

  beforeEach(() => {
    login();
    cy.url().should('include', '/inventory.html');
  });

  it('Exibir todos os 6 produtos com nome, preço e imagem', () => {
    cy.get('.inventory_item').should('have.length', 6);

    cy.get('.inventory_item').each(($item) => {
      cy.wrap($item).find('.inventory_item_name').should('not.be.empty');
      cy.wrap($item).find('.inventory_item_price').should('contain', '$');
      cy.wrap($item).find('img.inventory_item_img').should('be.visible');
    });
  });

  it('Ordenar produtos por nome (A a Z)', () => {
    cy.get('.product_sort_container').select('az');

    cy.get('.inventory_item_name').then(($items) => {
      const names = [...$items].map((el) => el.textContent);
      const sorted = [...names].sort((a, b) => a.localeCompare(b));
      expect(names).to.deep.equal(sorted);
    });
  });

  it('Ordenar produtos por nome (Z a A)', () => {
    cy.get('.product_sort_container').select('za');

    cy.get('.inventory_item_name').then(($items) => {
      const names = [...$items].map((el) => el.textContent);
      const sorted = [...names].sort((a, b) => b.localeCompare(a));
      expect(names).to.deep.equal(sorted);
    });
  });

  it('Ordenar produtos por preço (menor para maior)', () => {
    cy.get('.product_sort_container').select('lohi');

    cy.get('.inventory_item_price').then(($items) => {
      const prices = [...$items].map((el) => parseFloat(el.textContent.replace('$', '')));
      const sorted = [...prices].sort((a, b) => a - b);
      expect(prices).to.deep.equal(sorted);
    });
  });

  it('Ordenar produtos por preço (maior para menor)', () => {
    cy.get('.product_sort_container').select('hilo');

    cy.get('.inventory_item_price').then(($items) => {
      const prices = [...$items].map((el) => parseFloat(el.textContent.replace('$', '')));
      const sorted = [...prices].sort((a, b) => b - a);
      expect(prices).to.deep.equal(sorted);
    });
  });

  it('Navegar para a página de detalhes ao clicar em um produto', () => {
    cy.get('.inventory_item_name').first().then(($name) => {
      const productName = $name.text();

      cy.wrap($name).click();

      cy.url().should('include', '/inventory-item.html');
      cy.get('.inventory_details_name').should('contain', productName);
    });
  });

  it('Adicionar um produto ao carrinho e atualizar o contador', () => {
    cy.get('.shopping_cart_badge').should('not.exist');

    cy.get('.inventory_item')
      .first()
      .find('button')
      .click();

    cy.get('.shopping_cart_badge').should('have.text', '1');
  });

  it('Adicionar múltiplos produtos e refletir a quantidade correta no contador', () => {
    cy.get('.inventory_item button').eq(0).click();
    cy.get('.inventory_item button').eq(1).click();
    cy.get('.inventory_item button').eq(2).click();

    cy.get('.shopping_cart_badge').should('have.text', '3');
  });

  it('Remover um produto direto da listagem e o botão deve mudar para "Add to cart"', () => {
    cy.get('.inventory_item').first().find('button').as('actionButton');

    cy.get('@actionButton').should('contain.text', 'Add to cart').click();
    cy.get('@actionButton').should('contain.text', 'Remove');
    cy.get('.shopping_cart_badge').should('have.text', '1');

    cy.get('@actionButton').click();
    cy.get('@actionButton').should('contain.text', 'Add to cart');
    cy.get('.shopping_cart_badge').should('not.exist');
  });

  it('Exibir imagem quebrada (sl-404) para o problem_user (bug conhecido)', () => {
    cy.get('.inventory_item img.inventory_item_img')
      .first()
      .invoke('attr', 'src')
      .then((standardSrc) => {
        cy.window().then(() => {
          // Faz logout e loga novamente com o problem_user
          cy.get('#react-burger-menu-btn').click();
          cy.get('#logout_sidebar_link').should('be.visible').click();
          login('problem_user', 'secret_sauce');
        });
 
        cy.get('.inventory_item img.inventory_item_img')
          .first()
          .invoke('attr', 'src')
          .then((problemSrc) => {
            // Bug conhecido: problem_user exibe uma imagem de erro (sl-404...jpg)
            // em vez da imagem real do produto, diferente do standard_user.
            expect(problemSrc).to.not.eq(standardSrc);
            expect(problemSrc).to.include('sl-404');
          });
      });
  });

});