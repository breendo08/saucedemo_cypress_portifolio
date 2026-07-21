/// <reference types="cypress" />

describe('Fluxos End-to-End', () => {

  const login = (username = 'standard_user', password = 'secret_sauce') => {
    cy.visit('https://www.saucedemo.com/');
    cy.get('#user-name').type(username);
    cy.get('#password').type(password);
    cy.get('#login-button').click();
  };

  it('Completar o fluxo completo', () => {
    // 1. Login
    login();
    cy.url().should('include', '/inventory.html');

    // 2. Adicionar produto ao carrinho
    let nomeProduto;
    cy.get('.inventory_item').eq(0).find('.inventory_item_name').invoke('text').then((texto) => {
      nomeProduto = texto;
    });
    cy.get('.inventory_item').eq(0).find('button').click();
    cy.get('.shopping_cart_badge').should('have.text', '1');

    // 3. Ir para o carrinho e validar item
    cy.get('.shopping_cart_link').click();
    cy.url().should('include', '/cart.html');

    cy.get('.cart_item').should('have.length', 1).then(() => {
      cy.get('.cart_item .inventory_item_name').should('have.text', nomeProduto);
    });

    // 4. Ir para o checkout e preencher informações
    cy.get('[data-test="checkout"]').click();
    cy.url().should('include', '/checkout-step-one.html');

    cy.get('#first-name').type('João');
    cy.get('#last-name').type('Silva');
    cy.get('#postal-code').type('01310-000');
    cy.get('[data-test="continue"]').click();

    // 5. Validar overview e finalizar compra
    cy.url().should('include', '/checkout-step-two.html');
    cy.get('.summary_total_label').should('be.visible');
    cy.get('[data-test="finish"]').click();

    // 6. Validar confirmação da compra
    cy.url().should('include', '/checkout-complete.html');
    cy.get('.complete-header').should('contain.text', 'Thank you for your order!');

    // 7. Voltar para o inventário e fazer logout
    cy.get('[data-test="back-to-products"], #back-to-products').click();
    cy.url().should('include', '/inventory.html');

    cy.get('#react-burger-menu-btn').click();
    cy.get('#logout_sidebar_link').click();

    cy.url().should('eq', 'https://www.saucedemo.com/');
    cy.get('#login-button').should('be.visible');
  });

  it('Completar o fluxo com múltiplos produtos e valores finais corretos', () => {
    login();
    cy.url().should('include', '/inventory.html');

    // Adiciona 3 produtos e guarda os preços exibidos no inventário
    const precosAdicionados = [];

    cy.get('.inventory_item').each(($item, index) => {
      if (index < 3) {
        const preco = parseFloat($item.find('.inventory_item_price').text().replace('$', ''));
        precosAdicionados.push(preco);
        cy.wrap($item).find('button').click();
      }
    });

    cy.get('.shopping_cart_badge').should('have.text', '3');

    cy.get('.shopping_cart_link').click();
    cy.get('.cart_item').should('have.length', 3);

    cy.get('[data-test="checkout"]').click();
    cy.get('#first-name').type('Maria');
    cy.get('#last-name').type('Souza');
    cy.get('#postal-code').type('20040-020');
    cy.get('[data-test="continue"]').click();

    cy.url().should('include', '/checkout-step-two.html');

    // Valida que o subtotal bate com a soma dos preços adicionados no inventário
    cy.get('.summary_subtotal_label')
      .invoke('text')
      .then((text) => {
        const subtotalExibido = parseFloat(text.replace('Item total: $', ''));
        const subtotalEsperado = precosAdicionados.reduce((acc, val) => acc + val, 0);
        expect(subtotalExibido).to.be.closeTo(subtotalEsperado, 0.01);
      });

    // Valida que total = subtotal + taxa
    cy.get('.summary_subtotal_label').invoke('text').then((subtotalText) => {
      const subtotal = parseFloat(subtotalText.replace('Item total: $', ''));

      cy.get('.summary_tax_label').invoke('text').then((taxText) => {
        const taxa = parseFloat(taxText.replace('Tax: $', ''));

        cy.get('.summary_total_label').invoke('text').then((totalText) => {
          const total = parseFloat(totalText.replace('Total: $', ''));
          expect(total).to.be.closeTo(subtotal + taxa, 0.01);
        });
      });
    });

    cy.get('[data-test="finish"]').click();

    cy.url().should('include', '/checkout-complete.html');
    cy.get('.complete-header').should('contain.text', 'Thank you for your order!');

    // Carrinho deve estar vazio após a compra
    cy.get('.shopping_cart_badge').should('not.exist');
  });

  it('Não permitir acessar páginas internas diretamente sem login', () => {
    const paginasProtegidas = [
      '/inventory.html',
      '/cart.html',
      '/checkout-step-one.html',
      '/checkout-step-two.html',
      '/checkout-complete.html',
    ];

    paginasProtegidas.forEach((pagina) => {
      cy.visit(`https://www.saucedemo.com${pagina}`, { failOnStatusCode: false });

      cy.url().should('eq', 'https://www.saucedemo.com/');
      cy.get('[data-test="error"]')
        .should('be.visible')
        .and('contain.text', 'You can only access');
    });
  });

  it('Permitir login, logout e login novamente com sucesso', () => {
    login();
    cy.url().should('include', '/inventory.html');

    cy.get('#react-burger-menu-btn').click();
    cy.get('#logout_sidebar_link').click();
    cy.url().should('eq', 'https://www.saucedemo.com/');

    login();
    cy.url().should('include', '/inventory.html');
  });

  it('Impedir finalizar compra com usuário bloqueado', () => {
    cy.visit('https://www.saucedemo.com/');
    cy.get('#user-name').type('locked_out_user');
    cy.get('#password').type('secret_sauce');
    cy.get('#login-button').click();

    cy.url().should('eq', 'https://www.saucedemo.com/');
    cy.get('[data-test="error"]')
      .should('be.visible')
      .and('contain.text', 'Epic sadface: Sorry, this user has been locked out.');
  });

});