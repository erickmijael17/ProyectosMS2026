# ms-catalogo - Microservicio de Catálogo

Microservicio REST para la gestión de catálogo con **Spring Boot 3.2.4** y **Swagger/OpenAPI 3**.

## Tecnologías

- **Java 17** + **Spring Boot 3.2.4**
- **Spring Data JPA** (MySQL)
- **SpringDoc OpenAPI 2.0.2** (Swagger UI)
- **Lombok**
- **Bean Validation**

## Entidades

| Entidad | Endpoints |
|---------|-----------|
| **Categoria** | CRUD en `/categoria` |
| **Cliente** | CRUD en `/cliente` |
| **Producto** | CRUD en `/producto` (con relación ManyToOne a Categoria) |

## Cómo ejecutar

1. Asegúrate de tener MySQL corriendo en `localhost:3306`
2. Crea la base de datos `ms_catalogo`
3. Configura credenciales en `src/main/resources/application.properties`
4. Ejecuta:

```bash
./mvnw spring-boot:run
```

## Documentación Swagger

Una vez ejecutando, la documentación interactiva está disponible en:

- **Swagger UI:** [http://localhost:8080/doc/swagger-ui.html](http://localhost:8080/doc/swagger-ui.html)
- **OpenAPI JSON:** [http://localhost:8080/v3/api-docs](http://localhost:8080/v3/api-docs)

## Endpoints

### Categoria (`/categoria`)
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/categoria` | Listar todas las categorías |
| GET | `/categoria/{id}` | Buscar por ID |
| POST | `/categoria` | Crear categoría |
| PUT | `/categoria` | Actualizar categoría |
| DELETE | `/categoria/{id}` | Eliminar categoría |

### Cliente (`/cliente`)
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/cliente` | Listar clientes |
| GET | `/cliente/{id}` | Buscar por ID |
| POST | `/cliente` | Crear cliente |
| PUT | `/cliente` | Actualizar cliente |
| DELETE | `/cliente/{id}` | Eliminar cliente |

### Producto (`/producto`)
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/producto` | Listar productos |
| GET | `/producto/{id}` | Buscar por ID |
| POST | `/producto` | Crear producto |
| PUT | `/producto/{id}` | Actualizar producto |
| DELETE | `/producto/{id}` | Eliminar producto |

## Configuración

Las propiedades principales están en `application.properties`:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/ms_catalogo
spring.datasource.username=root
spring.datasource.password=
spring.jpa.hibernate.ddl-auto=update
springdoc.swagger-ui.path=/doc/swagger-ui.html
```
