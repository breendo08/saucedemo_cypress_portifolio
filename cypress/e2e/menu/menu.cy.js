/// <reference types="cypress" />

describe('Menu Lateral', () => {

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

  it('Abrir o menu lateral ao clicar no botão hambúrguer', () => {
    cy.get('.bm-menu-wrap').should('not.be.visible');

    cy.get('#react-burger-menu-btn').click();

    cy.get('.bm-menu-wrap').should('be.visible');
    cy.get('#inventory_sidebar_link').should('be.visible');
    cy.get('#about_sidebar_link').should('be.visible');
    cy.get('#logout_sidebar_link').should('be.visible');
    cy.get('#reset_sidebar_link').should('be.visible');
  });

  it('Fechar o menu lateral ao clicar no botão "X"', () => {
    cy.get('#react-burger-menu-btn').click();
    cy.get('.bm-menu-wrap').should('be.visible');

    cy.get('#react-burger-cross-btn').click();

    cy.get('.bm-menu-wrap').should('not.be.visible');
  });

  it('Navegar para o inventário ao clicar em "All Items"', () => {
    // Primeiro navega para outra página para validar que o link realmente redireciona
    cy.get('.inventory_item_name').first().click();
    cy.url().should('include', '/inventory-item.html');

    cy.get('#react-burger-menu-btn').click();
    cy.get('#inventory_sidebar_link').click();

    cy.url().should('include', '/inventory.html');
    cy.get('.inventory_list').should('be.visible');
  });

  it('Redirecionar para o site externo da Sauce Labs ao clicar em "About"', () => {
    cy.get('#react-burger-menu-btn').click();

    cy.get('#about_sidebar_link')
      .should('have.attr', 'href')
      .and('include', 'saucelabs.com');
  });

  it('Zerar o badge do carrinho ao clicar em "Reset App State"', () => {
    // Adiciona itens ao carrinho para gerar um estado a ser resetado
    cy.get('.inventory_item').eq(0).find('button').click();
    cy.get('.inventory_item').eq(1).find('button').click();
    cy.get('.shopping_cart_badge').should('have.text', '2');

    cy.get('#react-burger-menu-btn').click();
    cy.get('#reset_sidebar_link').click();

    cy.get('.shopping_cart_badge').should('not.exist');

    cy.get('.inventory_item').eq(0).find('button').should('contain.text', 'Remove');
  });

  it('Refletir "Add to cart" nos botões após reset e reload da página', () => {
    cy.get('.inventory_item').eq(0).find('button').click();

    cy.get('#react-burger-menu-btn').click();
    cy.get('#reset_sidebar_link').click();

    cy.reload();

    cy.get('.inventory_item').eq(0).find('button').should('contain.text', 'Add to cart');
    cy.get('.shopping_cart_badge').should('not.exist');
  });

  it('Manter o badge zerado ao navegar para o carrinho após o reset (sem reload)', () => {
    cy.get('.inventory_item').eq(0).find('button').click();

    cy.get('#react-burger-menu-btn').click();
    cy.get('#reset_sidebar_link').click();
    cy.get('#react-burger-cross-btn').click();

    cy.get('.shopping_cart_badge').should('not.exist');

    cy.get('.shopping_cart_link').click();
  });

  it('Fazer logout com sucesso ao clicar em "Logout"', () => {
    cy.get('#react-burger-menu-btn').click();
    cy.get('#logout_sidebar_link').should('be.visible').click();

    cy.url().should('eq', 'https://www.saucedemo.com/');
    cy.get('#login-button').should('be.visible');
  });

  it('Não manter a sessão ativa após logout', () => {
    cy.get('#react-burger-menu-btn').click();
    cy.get('#logout_sidebar_link').click();

    cy.url().should('eq', 'https://www.saucedemo.com/');

    cy.visit('https://www.saucedemo.com/inventory.html', { failOnStatusCode: false });

    cy.url().should('eq', 'https://www.saucedemo.com/');
    cy.get('[data-test="error"]')
      .should('be.visible')
      .and('contain.text', 'You can only access');
  });

  it('Exibir os 5 links esperados no menu, na ordem correta', () => {
    cy.get('#react-burger-menu-btn').click();

    cy.get('.bm-item-list a').then(($links) => {
      const ids = [...$links].map((el) => el.id);
      expect(ids).to.deep.equal([
        'inventory_sidebar_link',
        'dynamic_catalog_sidebar_link',
        'about_sidebar_link',
        'logout_sidebar_link',
        'reset_sidebar_link',
      ]);
    });
  });

});
