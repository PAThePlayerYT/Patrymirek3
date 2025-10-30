describe('Authentication Flow', () => {
  beforeEach(() => {
    cy.visit('http://localhost:3000/login'); // Assuming your frontend login page
  });

  it('should successfully log in a user', () => {
    cy.get('input[name="email"]').type('test@example.com');
    cy.get('input[name="password"]').type('password123');
    cy.get('button[type="submit"]').click();

    cy.url().should('include', '/dashboard'); // Assuming redirect to dashboard after login
    cy.contains('Welcome, test@example.com').should('be.visible'); // Check for a welcome message
  });

  it('should show an error for invalid credentials', () => {
    cy.get('input[name="email"]').type('wrong@example.com');
    cy.get('input[name="password"]').type('wrongpassword');
    cy.get('button[type="submit"]').click();

    cy.get('.error-message').should('be.visible').and('contain', 'Invalid credentials');
    cy.url().should('include', '/login');
  });

  // Add more tests for registration, logout, etc.
});
