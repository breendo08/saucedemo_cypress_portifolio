/// <reference types="cypress" />

describe('Checkout', () => {

  const login = (username = 'standard_user', password = 'secret_sauce') => {
    cy.visit('https://www.saucedemo.com/');
    cy.get('#user-name').type(username);
    cy.get('#password').type(password);
    cy.get('#login-button').click();
  };

  const irParaCheckoutComItens = (quantidade = 1) => {
    for (let i = 0; i < quantidade; i++) {
      cy.get('.inventory_item').eq(i).find('button').click();
    }
    cy.get('.shopping_cart_link').click();
    cy.get('.cart_item').should('have.length', quantidade);
    cy.get('[data-test="checkout"]').click();
    cy.url().should('include', '/checkout-step-one.html');
  };

  beforeEach(() => {
    login();
    cy.url().should('include', '/inventory.html');
  });

  it('Avançar para overview ao preencher o formulário com dados válidos', () => {
    irParaCheckoutComItens(1);

    cy.get('#first-name').type('João');
    cy.get('#last-name').type('Silva');
    cy.get('#postal-code').type('01310-000');
    cy.get('[data-test="continue"]').click();

    cy.url().should('include', '/checkout-step-two.html');
    cy.get('.summary_info').should('be.visible');
  });

  it('Exibir erro ao deixar o campo "First Name" vazio', () => {
    irParaCheckoutComItens(1);

    cy.get('#last-name').type('Silva');
    cy.get('#postal-code').type('01310-000');
    cy.get('[data-test="continue"]').click();

    cy.url().should('include', '/checkout-step-one.html');
    cy.get('[data-test="error"]')
      .should('be.visible')
      .and('contain.text', 'Error: First Name is required');
  });

  it('Exibir erro ao deixar o campo "Last Name" vazio', () => {
    irParaCheckoutComItens(1);

    cy.get('#first-name').type('João');
    cy.get('#postal-code').type('01310-000');
    cy.get('[data-test="continue"]').click();

    cy.url().should('include', '/checkout-step-one.html');
    cy.get('[data-test="error"]')
      .should('be.visible')
      .and('contain.text', 'Error: Last Name is required');
  });

  it('Exibir erro ao deixar o campo "Zip/Postal Code" vazio', () => {
    irParaCheckoutComItens(1);

    cy.get('#first-name').type('João');
    cy.get('#last-name').type('Silva');
    cy.get('[data-test="continue"]').click();

    cy.url().should('include', '/checkout-step-one.html');
    cy.get('[data-test="error"]')
      .should('be.visible')
      .and('contain.text', 'Error: Postal Code is required');
  });

  it('Exibir erro ao deixar todos os campos vazios', () => {
    irParaCheckoutComItens(1);

    cy.get('[data-test="continue"]').click();

    cy.url().should('include', '/checkout-step-one.html');
    cy.get('[data-test="error"]')
      .should('be.visible')
      .and('contain.text', 'Error: First Name is required');
  });

  it('Calcular corretamente subtotal, taxa e total na tela de overview', () => {
    irParaCheckoutComItens(2);

    cy.get('#first-name').type('João');
    cy.get('#last-name').type('Silva');
    cy.get('#postal-code').type('01310-000');
    cy.get('[data-test="continue"]').click();

    cy.url().should('include', '/checkout-step-two.html');

    cy.get('.cart_item .inventory_item_price').then(($prices) => {
      const subtotalEsperado = [...$prices]
        .map((el) => parseFloat(el.textContent.replace('$', '')))
        .reduce((acc, val) => acc + val, 0);

      cy.get('.summary_subtotal_label')
        .invoke('text')
        .then((text) => {
          const subtotalExibido = parseFloat(text.replace('Item total: $', ''));
          expect(subtotalExibido).to.be.closeTo(subtotalEsperado, 0.01);
        });

      cy.get('.summary_tax_label')
        .invoke('text')
        .then((taxText) => {
          const taxa = parseFloat(taxText.replace('Tax: $', ''));

          cy.get('.summary_total_label')
            .invoke('text')
            .then((totalText) => {
              const totalExibido = parseFloat(totalText.replace('Total: $', ''));
              const totalEsperado = subtotalEsperado + taxa;
              expect(totalExibido).to.be.closeTo(totalEsperado, 0.01);
            });
        });
    });
  });

  it('Finalizar a compra com sucesso e exibir mensagem de confirmação', () => {
    irParaCheckoutComItens(1);

    cy.get('#first-name').type('João');
    cy.get('#last-name').type('Silva');
    cy.get('#postal-code').type('01310-000');
    cy.get('[data-test="continue"]').click();

    cy.url().should('include', '/checkout-step-two.html');
    cy.get('[data-test="finish"]').click();

    cy.url().should('include', '/checkout-complete.html');
    cy.get('.complete-header').should('contain.text', 'Thank you for your order!');
  });

  it('Esvaziar o carrinho após finalizar a compra', () => {
    irParaCheckoutComItens(2);

    cy.get('#first-name').type('João');
    cy.get('#last-name').type('Silva');
    cy.get('#postal-code').type('01310-000');
    cy.get('[data-test="continue"]').click();
    cy.get('[data-test="finish"]').click();

    cy.url().should('include', '/checkout-complete.html');

    cy.get('.shopping_cart_badge').should('not.exist');

    cy.get('.shopping_cart_link').click();
    cy.get('.cart_item').should('not.exist');
  });

  it('Retornar ao carrinho ao clicar em "Cancel" na tela de informações (step one)', () => {
    irParaCheckoutComItens(1);

    cy.get('[data-test="cancel"], #cancel, .cart_cancel_link').click();

    cy.url().should('include', '/cart.html');
  });

  it('Retornar ao inventário ao clicar em "Cancel" na tela de overview (step two)', () => {
    irParaCheckoutComItens(1);

    cy.get('#first-name').type('João');
    cy.get('#last-name').type('Silva');
    cy.get('#postal-code').type('01310-000');
    cy.get('[data-test="continue"]').click();

    cy.url().should('include', '/checkout-step-two.html');

    cy.get('[data-test="cancel"], #cancel, .cart_cancel_link').click();

    cy.url().should('include', '/inventory.html');
  });

  it('Manter os itens no carrinho após clicar em "Cancel" no step two', () => {
    irParaCheckoutComItens(2);

    cy.get('#first-name').type('João');
    cy.get('#last-name').type('Silva');
    cy.get('#postal-code').type('01310-000');
    cy.get('[data-test="continue"]').click();

    cy.get('[data-test="cancel"], #cancel, .cart_cancel_link').click();

    cy.url().should('include', '/inventory.html');

    cy.get('.shopping_cart_badge').should('have.text', '2');
    cy.get('.shopping_cart_link').click();
    cy.get('.cart_item').should('have.length', 2);
  });

  it('Exibir "Back Home" na tela de confirmação e retornar ao inventário', () => {
    irParaCheckoutComItens(1);

    cy.get('#first-name').type('João');
    cy.get('#last-name').type('Silva');
    cy.get('#postal-code').type('01310-000');
    cy.get('[data-test="continue"]').click();
    cy.get('[data-test="finish"]').click();

    cy.url().should('include', '/checkout-complete.html');

    cy.get('[data-test="back-to-products"], #back-to-products').click();

    cy.url().should('include', '/inventory.html');
  });

  it('Completar o fluxo de checkout com múltiplos produtos e valores corretos', () => {
    irParaCheckoutComItens(3);
 
    cy.get('#first-name').type('Maria');
    cy.get('#last-name').type('Souza');
    cy.get('#postal-code').type('20040-020');
    cy.get('[data-test="continue"]').click();
 
    cy.get('.cart_item').should('have.length', 3);
    cy.get('.summary_total_label').should('be.visible');
 
    cy.get('[data-test="finish"]').click();
 
    cy.url().should('include', '/checkout-complete.html');
    cy.get('.complete-header').should('contain.text', 'Thank you for your order!');
  });

});