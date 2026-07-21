/// <reference types="cypress" />

describe('Carrinho', () => {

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

  it('Exibir corretamente os itens adicionados', () => {
    const produtos = [];

    cy.get('.inventory_item').eq(0).then(($item) => {
      produtos.push({
        nome: $item.find('.inventory_item_name').text(),
        preco: $item.find('.inventory_item_price').text(),
      });
    });
    cy.get('.inventory_item').eq(0).find('button').click();

    cy.get('.inventory_item').eq(1).then(($item) => {
      produtos.push({
        nome: $item.find('.inventory_item_name').text(),
        preco: $item.find('.inventory_item_price').text(),
      });
    });
    cy.get('.inventory_item').eq(1).find('button').click();

    cy.get('.shopping_cart_link').click();
    cy.url().should('include', '/cart.html');

    cy.get('.cart_item').should('have.length', 2).then(($cartItems) => {
      produtos.forEach((produto, index) => {
        cy.wrap($cartItems.eq(index)).within(() => {
          cy.get('.inventory_item_name').should('have.text', produto.nome);
          cy.get('.inventory_item_price').should('have.text', produto.preco);
          cy.get('.cart_quantity').should('have.text', '1');
        });
      });
    });
  });

  it('Remover um item do carrinho e atualizar o contador', () => {
    cy.get('.inventory_item').eq(0).find('button').click();
    cy.get('.inventory_item').eq(1).find('button').click();
    cy.get('.shopping_cart_badge').should('have.text', '2');

    cy.get('.shopping_cart_link').click();
    cy.get('.cart_item').should('have.length', 2);

    cy.get('.cart_item').first().find('button').click();

    cy.get('.cart_item').should('have.length', 1);
    cy.get('.shopping_cart_badge').should('have.text', '1');
  });

  it('Remover todos os itens e não exibir nenhum item no carrinho', () => {
    cy.get('.inventory_item').eq(0).find('button').click();
    cy.get('.shopping_cart_link').click();

    cy.get('.cart_item').should('have.length', 1);
    cy.get('.cart_item').find('button').click();

    cy.get('.cart_item').should('not.exist');
    cy.get('.shopping_cart_badge').should('not.exist');
  });

  it('Exibir o carrinho vazio quando nenhum item foi adicionado', () => {
    cy.get('.shopping_cart_link').click();

    cy.url().should('include', '/cart.html');
    cy.get('.cart_item').should('not.exist');
    cy.get('.shopping_cart_badge').should('not.exist');
  });

  it('Retornar para o inventário ao clicar em "Continue Shopping"', () => {
    cy.get('.inventory_item').eq(0).find('button').click();
    cy.get('.shopping_cart_link').click();

    cy.url().should('include', '/cart.html');

    cy.get('[data-test="continue-shopping"]').click();

    cy.url().should('include', '/inventory.html');
    cy.get('.inventory_list').should('be.visible');
  });

  it('Navegar para o formulário de checkout ao clicar em "Checkout"', () => {
    cy.get('.inventory_item').eq(0).find('button').click();
    cy.get('.shopping_cart_link').click();

    cy.url().should('include', '/cart.html');

    cy.get('[data-test="checkout"]').click();

    cy.url().should('include', '/checkout-step-one.html');
    cy.get('#first-name').should('be.visible');
  });

  it('Não permitir checkout com o carrinho vazio', () => {
    cy.get('.shopping_cart_link').click();
    cy.get('.cart_item').should('not.exist');

    cy.get('[data-test="checkout"]').click();

    cy.url().should('include', '/checkout-step-one.html');
  });

  it('Manter os itens no carrinho ao navegar entre carrinho e inventário', () => {
    cy.get('.inventory_item').eq(0).find('button').click();
    cy.get('.shopping_cart_link').click();

    cy.get('.cart_item').should('have.length', 1);

    cy.get('[data-test="continue-shopping"]').click();
    cy.get('.shopping_cart_badge').should('have.text', '1');

    cy.get('.shopping_cart_link').click();
    cy.get('.cart_item').should('have.length', 1);
  });

});
