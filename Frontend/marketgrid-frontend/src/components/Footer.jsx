import React from 'react';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <p>&copy; {new Date().getFullYear()} MarketGrid Commerce. Microservices Architecture System.</p>
      </div>
    </footer>
  );
};

export default Footer;
