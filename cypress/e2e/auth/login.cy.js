/// <reference types="cypress" />
describe('Login', () => {

  beforeEach(() => {
    cy.visit('https://www.saucedemo.com/');
  });

  it('Logar com sucesso usando credenciais válidas', () => {
    cy.get('#user-name').type('standard_user');
    cy.get('#password').type('secret_sauce');
    cy.get('#login-button').click();

    cy.url().should('include', '/inventory.html');
    cy.get('.inventory_list').should('be.visible');
  });

  it('Login com usuário bloqueado', () => {
    cy.get('#user-name').type('locked_out_user');
    cy.get('#password').type('secret_sauce');
    cy.get('#login-button').click();

    cy.url().should('include', 'saucedemo.com');
    cy.url().should('not.include', '/inventory.html');
    cy.get('[data-test="error"]')
      .should('be.visible')
      .and('contain.text', 'Epic sadface: Sorry, this user has been locked out.');
  });

  it('Login com senha incorreta', () => {
    cy.get('#user-name').type('standard_user');
    cy.get('#password').type('senha_errada');
    cy.get('#login-button').click();

    cy.url().should('not.include', '/inventory.html');
    cy.get('[data-test="error"]')
      .should('be.visible')
      .and('contain.text', 'Username and password do not match any user in this service');
  });

  it('Login com usuário inexistente', () => {
    cy.get('#user-name').type('usuario_fantasma');
    cy.get('#password').type('secret_sauce');
    cy.get('#login-button').click();

    cy.url().should('not.include', '/inventory.html');
    cy.get('[data-test="error"]')
      .should('be.visible')
      .and('contain.text', 'Username and password do not match any user in this service');
  });

  it('Erro ao tentar logar com usuário e senha em branco', () => {
    cy.get('#login-button').click();

    cy.get('[data-test="error"]')
      .should('be.visible')
      .and('contain.text', 'Username is required');
  });

  it('Erro ao tentar logar apenas com o campo senha em branco', () => {
    cy.get('#user-name').type('standard_user');
    cy.get('#login-button').click();

    cy.get('[data-test="error"]')
      .should('be.visible')
      .and('contain.text', 'Password is required');
  });

  it('Erro ao tentar logar apenas com o campo usuário em branco', () => {
    cy.get('#password').type('secret_sauce');
    cy.get('#login-button').click();

    cy.get('[data-test="error"]')
      .should('be.visible')
      .and('contain.text', 'Username is required');
  });

  it('Fechar a mensagem de erro ao clicar no botão "X"', () => {
    cy.get('#login-button').click();
    cy.get('[data-test="error"]').should('be.visible');

    cy.get('.error-button').click();
    cy.get('[data-test="error"]').should('not.exist');
  });

  it('Logar com login mais lento', () => {
    // Aumenta o timeout padrão, já que esse usuário simula lentidão proposital
    cy.get('#user-name').type('performance_glitch_user');
    cy.get('#password').type('secret_sauce');

    const start = Date.now();
    cy.get('#login-button').click();

    cy.url('.inventory_list', { timeout: 15000 })
      .should('include', '/inventory.html')
      .then(() => {
        const duration = Date.now() - start;
        cy.log(`Tempo de login: ${duration}ms`);
      });
  });

  it('Logar com login com problemas', () => {
    cy.get('#user-name').type('problem_user');
    cy.get('#password').type('secret_sauce');
    cy.get('#login-button').click();

    cy.url().should('include', '/inventory.html');
  });

  it('Logout com sucesso via menu hambúrguer e retornar à tela de login', () => {
    cy.get('#user-name').type('standard_user');
    cy.get('#password').type('secret_sauce');
    cy.get('#login-button').click();

    cy.url().should('include', '/inventory.html');

    cy.get('#react-burger-menu-btn').click();
    cy.get('#logout_sidebar_link').should('be.visible').click();

    cy.url().should('eq', 'https://www.saucedemo.com/');
    cy.get('#login-button').should('be.visible');
  });

  it('Não deve permitir acesso direto à página de inventário sem login', () => {
    cy.visit('https://www.saucedemo.com/inventory.html', { failOnStatusCode: false });
 
    cy.url().should('eq', 'https://www.saucedemo.com/');
    cy.get('[data-test="error"]')
      .should('be.visible')
      .and('contain.text', 'You can only access');
  });

});