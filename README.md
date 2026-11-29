# MarketGrid Commerce

MarketGrid is a multi-vendor e-commerce application built with Spring Boot Microservices, Netflix Eureka, Spring Cloud Gateway MVC, OpenFeign, JWT Authentication, MySQL 8, React (Vite), and Docker.

## Repository Structure

```text
SOA_PROJECT/
├── Backend/
│   ├── eureka-server/      # Service Discovery (port 8761)
│   ├── api-gateway/        # Spring Cloud Gateway MVC + CORS + JWT Filter (port 8081)
│   ├── user-service/       # Auth, Registration, User Management (port 8082)
│   ├── vendor-service/     # Vendor Registration & Lifecycle (port 8083)
│   ├── product-service/    # Product Catalog & Stock Management (port 8084)
│   └── order-service/      # Order Placement & Status Management (port 8085)
└── Frontend/
    └── marketgrid-frontend/ # React + Vite SPA served via Nginx (port 3000 -> 80)
```

## Tech Stack

- **Backend**: Java 21, Spring Boot 3.5.7, Spring Cloud 2025.0.0, Spring Security, JJWT, Spring Data JPA, Hibernate, MySQL 8
- **Frontend**: React, Vite, Axios, React Router, Nginx
- **Containerization**: Docker multi-stage builds (`Dockerfile` per service and frontend)
