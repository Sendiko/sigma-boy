# Sigma Badminton Arena API Documentation

Welcome to the backend API reference for the **Sigma Badminton Arena Management System**. This system provides dual authentication support:
- **Cookie-based sessions** for web clients
- **JWT tokens** for mobile apps

Both methods support role-based access control (RBAC) with `admin` and `user` (player) roles.

---

## Table of Contents
1. [Authentication API](#1-authentication-api)
2. [Bookings API](#2-bookings-api)
3. [Courts API](#3-courts-api)
4. [Inventory API](#4-inventory-api)
5. [Profile API](#5-profile-api)
6. [Activities API](#6-activities-api)

---

## 1. Authentication API

All authentication routes are located under `/api/auth/*`.

### Authentication Methods

#### Web Clients (Cookie-based)
Web applications automatically receive an HTTP-only session cookie upon login. No additional setup required.

#### Mobile Apps (JWT Token-based)
Mobile applications receive a JWT token upon login/registration. Include the token in all subsequent requests:

```
Authorization: Bearer <your-jwt-token>
```

### POST `/api/auth/login`
Authenticates a user and returns session information.

* **URL**: `/api/auth/login`
* **Method**: `POST`
* **Headers**: `Content-Type: application/json`
* **Request Body**:
  ```json
  {
    "username": "admin",
    "password": "admin123"
  }
  ```
  *(Default player credentials: `player` / `player123`)*
* **Responses**:
  * **200 OK**:
    ```json
    {
      "user": {
        "id": "user-uuid",
        "username": "admin",
        "role": "admin",
        "profileId": "profile-uuid"
      },
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    }
    ```
    *Web clients: Session cookie is automatically set. Mobile apps: Use the `token` field in Authorization header.*
  * **401 Unauthorized**: Invalid credentials.
    ```json
    { "error": "Invalid username or password" }
    ```

### POST `/api/auth/register`
Creates a new user account and returns authentication information.

* **URL**: `/api/auth/register`
* **Method**: `POST`
* **Headers**: `Content-Type: application/json`
* **Request Body**:
  ```json
  {
    "username": "newplayer",
    "password": "password123",
    "name": "New Player"
  }
  ```
* **Responses**:
  * **201 Created**:
    ```json
    {
      "message": "User registered successfully",
      "user": {
        "id": "user-uuid",
        "username": "newplayer",
        "role": "user",
        "profileId": "profile-uuid"
      },
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    }
    ```
    *Web clients: Session cookie is automatically set. Mobile apps: Use the `token` field in Authorization header.*
  * **400 Bad Request**: Missing username or password.
    ```json
    { "error": "Username and password are required" }
    ```
  * **409 Conflict**: Username already exists.
    ```json
    { "error": "Username already exists" }
    ```

### POST `/api/auth/logout`
Clears the session cookie and signs the user out.

* **URL**: `/api/auth/logout`
* **Method**: `POST`
* **Responses**:
  * **200 OK**:
    ```json
    { "success": true }
    ```

### GET `/api/auth/me`
Retrieves details of the currently logged-in session.

* **URL**: `/api/auth/me`
* **Method**: `GET`
* **Responses**:
  * **200 OK (Authenticated)**:
    ```json
    {
      "authenticated": true,
      "user": {
        "username": "player",
        "role": "user",
        "profileId": "p-player"
      }
    }
    ```
  * **200 OK (Unauthenticated)**:
    ```json
    {
      "authenticated": false
    }
    ```

---

## 2. Bookings API

Manages badminton court reservations.

### GET `/api/bookings`
Retrieves a list of all court bookings.

* **URL**: `/api/bookings`
* **Method**: `GET`
* **Authentication**: Required (any role)
* **Response (200 OK)**:
  ```json
  [
    {
      "id": "b-1",
      "playerName": "Alex Mercer",
      "courtId": "C1",
      "courtName": "Court 1 (Premium)",
      "startTime": "08:00",
      "duration": "1.5 Hours",
      "type": "Single Match",
      "status": "Confirmed",
      "bookingDate": "2026-06-29"
    }
  ]
  ```

### POST `/api/bookings`
Creates a new court booking slot. Contains built-in overlap verification and availability checks.

* **URL**: `/api/bookings`
* **Method**: `POST`
* **Authentication**: Required (any role)
* **Request Body**:
  ```json
  {
    "courtId": "C1",
    "startTime": "10:30",
    "duration": "1.5 Hours",
    "type": "Practice Session",
    "bookingDate": "2026-06-29",
    "playerName": "David K."
  }
  ```
  * *Note: If the logged-in user has the `user` role, the server locks the reservation under the user's profile name, ignoring any provided `playerName` input.*
* **Responses**:
  * **200 OK (Created)**: Returns the created booking object.
  * **400 Bad Request**: Missing mandatory parameter fields.
  * **409 Conflict**:
    * Court is currently set to Maintenance/Out of Service.
    * Requested time slot overlaps with an existing reservation.
    ```json
    { "error": "Conflict: Court is already booked by Alex Mercer from 08:00 for 1.5 Hours." }
    ```

### DELETE `/api/bookings/[id]`
Cancels an existing court reservation.

* **URL**: `/api/bookings/:id`
* **Method**: `DELETE`
* **Authentication**: Required
  * `admin` role can delete any booking.
  * `user` (player) role can only delete their own bookings.
* **Responses**:
  * **200 OK**:
    ```json
    { "success": true, "message": "Booking cancelled successfully" }
    ```
  * **403 Forbidden**: Accessing a booking owned by another player.
  * **404 Not Found**: Booking ID does not exist.

---

## 3. Courts API

Manages physical badminton court spaces.

### GET `/api/courts`
Retrieves the complete list of courts.

* **URL**: `/api/courts`
* **Method**: `GET`
* **Authentication**: None required (publicly readable)
* **Response (200 OK)**:
  ```json
  [
    {
      "id": "C1",
      "name": "Court 1",
      "isPremium": true,
      "status": "Available"
    },
    {
      "id": "C2",
      "name": "Court 2",
      "isPremium": false,
      "status": "Maintenance"
    }
  ]
  ```

### POST `/api/courts`
Registers a new court area.

* **URL**: `/api/courts`
* **Method**: `POST`
* **Authentication**: Required (`admin` only)
* **Request Body**:
  ```json
  {
    "id": "C7",
    "name": "Court 7",
    "isPremium": false,
    "status": "Available"
  }
  ```
* **Responses**:
  * **200 OK (Created)**: Returns the new court details.
  * **409 Conflict**: Court ID already exists in the database.
  * **403 Forbidden**: Attempted by a player (`user` role).

### PATCH `/api/courts/[id]`
Modifies name, premium classification, or status flags on an existing court.

* **URL**: `/api/courts/:id`
* **Method**: `PATCH`
* **Authentication**: Required (`admin` only)
* **Request Body** (All fields optional):
  ```json
  {
    "name": "Renovated Court 1",
    "isPremium": true,
    "status": "Maintenance"
  }
  ```
* **Responses**:
  * **200 OK**: Returns the updated court details.
  * **404 Not Found**: Court ID not found.

### DELETE `/api/courts/[id]`
Removes a court from the database and cascades deletion by cancelling all active reservations on it.

* **URL**: `/api/courts/:id`
* **Method**: `DELETE`
* **Authentication**: Required (`admin` only)
* **Responses**:
  * **200 OK**:
    ```json
    { "success": true, "message": "Court C1 deleted successfully" }
    ```
  * **404 Not Found**: Court ID not found.

---

## 4. Inventory API

Manages shop rackets, grips, shuttlecocks, and equipment stock levels.

### GET `/api/inventory`
Retrieves a list of all products in stock.

* **URL**: `/api/inventory`
* **Method**: `GET`
* **Authentication**: Required (`admin` only)
* **Response (200 OK)**:
  ```json
  [
    {
      "id": "i-1",
      "name": "Pro Racket V2",
      "category": "Rackets",
      "stockLevel": 24,
      "sku": "RC-001",
      "status": "In Stock"
    }
  ]
  ```

### POST `/api/inventory`
Adds a new item to the inventory roster.

* **URL**: `/api/inventory`
* **Method**: `POST`
* **Authentication**: Required (`admin` only)
* **Request Body**:
  ```json
  {
    "name": "Tension Grip Pro",
    "category": "Grips",
    "stockLevel": 15,
    "sku": "GR-002"
  }
  ```
* **Responses**:
  * **200 OK (Created)**: Returns the registered inventory item.

### PATCH `/api/inventory/[id]`
Adjusts the stock level and status classification of an inventory item.

* **URL**: `/api/inventory/:id`
* **Method**: `PATCH`
* **Authentication**: Required (`admin` only)
* **Request Body**:
  ```json
  {
    "stockLevel": 35
  }
  ```
  *(Status adjusts to "Low Stock" if `stockLevel <= 5`, "Out of Stock" if `0`, or "In Stock" if `> 5`)*
* **Responses**:
  * **200 OK**: Returns the updated inventory item.

---

## 5. Profile API

Retrieves and modifies member information.

### GET `/api/profile`
Retrieves the logged-in user's profile details.

* **URL**: `/api/profile`
* **Method**: `GET`
* **Authentication**: Required
* **Response (200 OK)**:
  ```json
  {
    "id": "p-player",
    "name": "Alex Mercer",
    "membership": "Pro Member",
    "bio": "Aggressive baseline player.",
    "avatar": "https://lh3.googleusercontent.com/...",
    "matchesPlayed": 142,
    "winRate": 68,
    "skills": {
      "speed": 85,
      "stamina": 90,
      "accuracy": 75,
      "agility": 80
    }
  }
  ```

### PATCH `/api/profile`
Updates profile parameters.

* **URL**: `/api/profile`
* **Method**: `PATCH`
* **Authentication**: Required
* **Request Body** (All fields optional):
  ```json
  {
    "name": "Alex J. Mercer",
    "bio": "Coach of Strikers",
    "skills": {
      "speed": 88,
      "stamina": 92,
      "accuracy": 78,
      "agility": 80
    }
  }
  ```
* **Responses**:
  * **200 OK**: Returns the updated profile details.

---

## 6. Activities API

Tracks dynamic operations logs for dashboard statistics.

### GET `/api/activities`
Retrieves the list of activities logs, ordered by newest first.

* **URL**: `/api/activities`
* **Method**: `GET`
* **Authentication**: Required
* **Response (200 OK)**:
  ```json
  [
    {
      "id": "a-1782710382000",
      "description": "Added new court: Court 7 (C7).",
      "icon": "add_circle",
      "createdAt": 1782710382000
    }
  ]
  ```
