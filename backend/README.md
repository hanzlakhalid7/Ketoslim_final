# Ketoslim Backend API

This is the backend API for the Ketoslim project, built with Node.js, Express, TypeScript, and MongoDB.


## Key Features

*   **Secure Authentication**: JSON Web Tokens (JWT) for stateless authentication.
*   **Data Validation**: Generic middleware using Joi for request payload validation.
*   **Role-Based Access Control**: Middleware to protect admin-only routes.
*   **Logging**: HTTP request logging using Winston.
*   **Error Handling**: Centralized error handling mechanism.
*   **Testing**: Integrated Jest for unit and integration testing.

## Prerequisites

-   **Node.js** (v18 or higher recommended)
-   **MongoDB** (Running locally or a cloud instance)

## Setup Instructions

1.  **Clone the repository** (if you haven't already).

2.  **Install Dependencies**:
    ```bash
    npm install
    ```

3.  **Environment Configuration**:
    Create a `.env` file in the root directory with the following variables:
    ```env
    PORT=3000
    MONGODB_URI=mongodb://127.0.0.1:27017/pixelpk
    SESSION_SECRET=your_super_secret_jwt_key
    ```
    *   `PORT`: The port the server will run on (default: 3000).
    *   `MONGODB_URI`: Your MongoDB connection string.
    *   `SESSION_SECRET`: A secret key used for signing JWT tokens.

4.  **Run the Server**:
    *   **Development Mode** (with hot-reloading):
        ```bash
        npm run dev
        ```
    *   **Build & Start Production**:
        ```bash
        npm run build
        npm start
        ```

5.  **Running Tests**:
    The project uses **Jest** and **Supertest** for integration testing. To run the test suite:
    ```bash
    npm test
    ```
    This will execute all tests located in `src/tests`, including authentication and sales flows.
    *   Ensure your `.env` contains a `SESSION_SECRET` (used by tests).
    *   Tests run with `detectOpenHandles` to identify potential resource leaks.

## API Documentation

The API is organized into several modules. All protected endpoints require a valid JWT token in the `Authorization` header.

**Header Format:**
```
Authorization: Bearer <your_token_here>
```

---

### 1. Authentication (`/Auth`)

Manage user accounts and sessions.

#### **Scenario: Register a new user**
**Endpoint:** `POST /Auth/register`

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securePassword123",
  "role": "user" 
}
```
*Note: `role` is optional, defaults usually to 'user' if not handled differently.*

**Response (201 Created):**
```json
{
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### **Scenario: Login an existing user**
**Endpoint:** `POST /Auth/login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Response (200 OK):**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### **Scenario: Get current user profile**
**Endpoint:** `GET /Auth/me`
**Headers:** `Authorization: Bearer <token>`

**Response (200 OK):**
```json
{
  "message": "User info",
  "user": {
    "_id": "64f8a...",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

#### **Scenario: Logout**
**Endpoint:** `GET /Auth/logout`

**Response (200 OK):**
```json
{
  "message": "Logout successful",
  "token": null
}
```

---

### 2. Forms (`/Form`)

Submit and retrieve health/fitness forms.

#### **Scenario: Submit a new health form**
**Endpoint:** `POST /Form/create`
**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "gender": "Male",
  "fatScale": 20,
  "bmi": 24.5,
  "calorie": 2500,
  "water": 3,
  "weightLoss": 5,
  "days": 30
}
```

**Response (201 Created):**
```json
{
  "message": "Form created successfully",
  "form": {
    "userId": "john@example.com",
    "gender": "Male",
    "fatScale": 20,
    "bmi": 24.5,
    "calorie": 2500,
    "water": 3,
    "weightLoss": 5,
    "days": 30,
    "_id": "64f8b...",
    "createdAt": "2023-09-06T10:00:00.000Z"
  }
}
```

#### **Scenario: Get my submitted forms**
**Endpoint:** `GET /Form/getById`
**Headers:** `Authorization: Bearer <token>`

**Response (200 OK):**
```json
{
  "message": "Forms fetched successfully",
  "forms": [
    {
      "_id": "64f8b...",
      "userId": "john@example.com",
      "gender": "Male",
      "fatScale": 20,
      "bmi": 24.5,
      "calorie": 2500,
      "water": 3,
      "weightLoss": 5,
      "days": 30
    }
  ]
}
```

---

### 3. Results (`/Result`)

Generate and retrieve analysis results based on submitted forms.

#### **Scenario: Generate results from forms**
**Endpoint:** `POST /Result/resultSubmit`
**Headers:** `Authorization: Bearer <token>`

*This endpoint triggers the calculation service to process your submitted forms and generate a result plan.*

**Response (201 Created):**
```json
{
  "message": "Results generated successfully"
}
```

#### **Scenario: Get my results**
**Endpoint:** `GET /Result/getById`
**Headers:** `Authorization: Bearer <token>`

**Response (200 OK):**
```json
{
  "message": "Results fetched successfully",
  "results": [
    {
      "_id": "64f8c...",
      "userId": "john@example.com",
      "formSubmissionId": "64f8b...",
      "steps": [
        {
          "icon": "icon_url",
          "title": "Step 1",
          "subtitle": "Start here",
          "description": "Description of step 1",
          "image": "image_url",
          "callouts": "Important note"
        }
      ]
    }
  ]
}
```

---

### 4. Sales (`/Sales`)

E-commerce functionality for products and orders.

#### **Scenario: Create a new product (Admin Only)**
**Endpoint:** `POST /Sales/newProduct`
**Headers:** `Authorization: Bearer <admin_token>`

**Request Body:**
```json
{
  "sku": "PROD-001",
  "name": "Fitness Plan Basic",
  "price": 49.99,
  "currency": "USD",
  "active": true,
  "createdAt": "2023-09-06"
}
```

**Response (201 Created):**
```json
{
  "message": "Product created successfully",
  "product": {
    "sku": "PROD-001",
    "name": "Fitness Plan Basic",
    "price": 49.99,
    "currency": "USD",
    "active": true,
    "_id": "64f8d..."
  }
}
```

#### **Scenario: List all products**
**Endpoint:** `GET /Sales/products`
**Headers:** `Authorization: Bearer <token>`

**Response (200 OK):**
```json
{
  "products": [
    {
      "sku": "PROD-001",
      "name": "Fitness Plan Basic",
      "price": 49.99,
      "currency": "USD",
      "active": true
    }
  ]
}
```

#### **Scenario: Create or Update an Order**
**Endpoint:** `POST /Sales/createOrder`
**Headers:** `Authorization: Bearer <token>`

*Adds items to the user's current pending order (cart).*

**Request Body:**
```json
{
  "items": [
    {
      "sku": "PROD-001",
      "quantity": 1
    }
  ]
}
```

**Response (200 OK / 201 Created):**
```json
{
  "message": "Order created successfully",
  "order": {
    "userId": "john@example.com",
    "items": [
      {
        "sku": "PROD-001",
        "quantity": 1
      }
    ],
    "status": false,
    "total": 49.99,
    "currency": "USD",
    "_id": "64f8e..."
  }
}
```

#### **Scenario: Pay for an Order**
**Endpoint:** `POST /Sales/pay`
**Headers:** `Authorization: Bearer <token>`

*Marks the pending order as paid.*

**Request Body:**
```json
{
  "paymentRef": "PAY-123456789"
}
```

**Response (200 OK):**
```json
{
  "message": "Payment successful",
  "order": {
    "_id": "64f8e...",
    "status": true,
    "paymentRef": "PAY-123456789"
  }
}
```

---

### 5. Meal Plans (`/MealPlan`)

Manage created meal plans and history.

#### **Scenario: Get current meal plan**
**Endpoint:** `GET /MealPlan/get`
**Headers:** `Authorization: Bearer <token>`

**Response (200 OK):**
```json
{
  "mealPlan": [
    {
       "day": "Monday",
       "meals": [ ... ]
    }
  ]
}
```

#### **Scenario: Save a meal plan**
**Endpoint:** `POST /MealPlan/save`
**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "items": [
    {
      "day": "Monday",
      "meals": [ ... ]
    }
  ],
  "stats": {
    "calories": 2000,
    "protein": 150
  }
}
```

**Response (201 Created):**
```json
{
  "message": "Meal plan saved successfully",
  "mealPlan": {
    "_id": "64f8f...",
    "userId": "john@example.com",
    "items": [ ... ],
    "stats": { ... },
    "updatedAt": "...",
    "createdAt": "..."
  }
}
```

#### **Scenario: Get meal plan history**
**Endpoint:** `GET /MealPlan/history`
**Headers:** `Authorization: Bearer <token>`

**Response (200 OK):**
```json
{
  "plans": [
    {
      "_id": "64f8f...",
      "createdAt": "..."
    },
    {
      "_id": "64f8e...",
      "createdAt": "..."
    }
  ]
}
```
