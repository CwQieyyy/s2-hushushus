# s2-hushushus · Section 2 · Group 06

Live: https://s2-hushushus.web.app

| Matric  | Role       | Shop             | Feature               | Branch                    | Folder                        |
| ------- | ---------- | ---------------- | --------------------- | ------------------------- | ----------------------------- |
| 2416428 | Setup lead | Qieyy Restaurant | Queue Estimator       | feature-queueestimator    | src/features/queueestimator   |
| 2418002 | Member     | Bulan Brew       | Favorites             | feature-favorites         | src/features/favorites        |
| 2419572 | Member     | Crave Corner     | Ratings & Reviews     | feature-ratingsandreviews | src/features/ratingandreviews |
| 2413110 | Member     | Yumsjom          | Group Orders          | feature-grouporder        | src/features/grouporder       |
| 2413997 | Member     | Chowder Fed      | Allergen & Halal Info | feature-AllergensHalal            | src/features/AllergensHalal   |

## Features

### Queue Estimator (2416428)

Shop: Qieyy Restaurant
Feature folder: `src/features/queueestimator`

The Queue Estimator feature allows students to check the estimated waiting time before placing an order. It uses the number of active orders and the shop's preparation time to calculate the estimated waiting time.

#### Main Functionalities

- View the number of active orders in a shop
- View the estimated waiting time
- Calculate waiting time based on active orders and preparation time
- Allow shop owners to update the preparation time
- Receive real-time queue updates using Firestore
- Display updated waiting estimates when new orders are placed
- Support different preparation times for each shop

#### Firestore Data Structure

Queue settings are stored under:

`shopQueueSettings/{shopId}`

Queue orders are stored under:

`shopQueues/{shopId}/orders/{orderId}`

| Field | Description |
| ----- | ----------- |
| prepMinutes | Preparation time required for each order |
| status | Current order status |
| createdAt | Timestamp when the order is created |

#### Security Rules

- Only authenticated users can view queue information
- Only the shop owner or admin can update preparation time
- Preparation time must be between 1 and 120 minutes
- Queue orders can only be created with pending status
- Only the shop owner or admin can update order status
- Queue orders cannot be deleted

### Favorites (2418002)

Shop: Bulan Brew
Feature folder: `src/features/favorites`

The Favorites feature allows users to save their favorite food and drink menu by clicking the heart button at the preferred menu.

#### Main Functionalities

- Add or remove menu item from favorites using the heart button
- View all saved items on the My Favorites page
- View item details, price and availability
- Can add the favorite items directly to cart
- View total number of saved items
- View favorite updates in real time using Firestore
- Each user can only favorite each menu item once

#### Firestore Data Structure

Favorites are stored under: `users/{userId}/favourites/{itemId}`

| Field       | Description                       |
| ----------- | --------------------------------- |
| itemId      | Unique ID of the menu item        |
| vendorId    | Unique ID of the shop             |
| vendorName  | Name of the shop                  |
| itemName    | Name of the saved menu item       |
| description | Description of the menu item      |
| price       | Price of the menu item            |
| category    | Category of the menu item         |
| available   | Availability of the menu item     |
| savedAt     | Timestamp when the item was saved |

#### Security Rules

- Only authenticated users can access favorites
- Users can only view, add, update or delete their own favorites
- The item ID must match the favorite document ID
- All required fields must be provided
- Users cannot access another user's favorites

### Ratings & Reviews (2419572)

Shop: Crave Corner  
Feature folder: `src/features/ratingandreviews`

The Ratings & Reviews feature allows users to share feedback about a shop by giving star rating and writing review.

#### Main Functionalities

- View the average rating and total number of reviews
- View reviews without sign in
- Submit rating from 1 to 5 stars and write a review
- Edit or delete their own review
- View review updates in real time using Firestore
- Each user can submit one review per shop

#### Firestore Data Structure

Reviews are stored under:
`vendors/{shopId}/reviews/{userId}`

| Field     | Description                    |
| --------- | ------------------------------ |
| userId    | Unique ID of the reviewer      |
| userName  | Display name of the reviewer   |
| rating    | Star rating from 1 to 5        |
| comment   | Review written by the user     |
| createdAt | Review creation timestamp      |
| updatedAt | Latest review update timestamp |

#### Security Rules

- All users can view reviews
- Only authenticated users can submit review
- Users can only edit or delete their own review
- Ratings must be between 1 and 5
- Review comments must not be empty or exceed 500 characters

### Group Orders (2413110)

shop : YumsJom
feature folder : `src/features/grouporder`

this Group Orders feature allows students to create a shared food order from a shop. Other students can join using unique joining code and add their own menu items to the group order

### Main Functionalities

- create group order by entering group name
- generate unique joining code
- join existing group order using the joining code
- view previous group order that been join before, from the selected shop
- view group members and their shared menu items
- add available menu items to the group order
- automatically calculate the total price for the group order
- get real time updates through Firestore
- allow group organiser to close the group order

### Firestore Data Structure

group order information is stored in :

- `groupOrders/{groupOrderId}`
- `groupOrders/{groupOrderId}/members/{userId}`
- `groupOrders/{groupOrderId}/items/{itemId}`
- `groupOrderCodes/{joinCode}`
- `users/{userId}/groupOrders/{groupOrderId}`

| Field         | Description                             |
| ------------- | --------------------------------------- |
| shopId        | selected shop ID                        |
| groupOrderId  | group order ID                          |
| groupName     | group name                              |
| joinCode      | code used to join group order           |
| createdBy     | Organizer's user ID                     |
| createdByName | organizer's name                        |
| status        | group order status                      |
| closedAt      | group closing time                      |
| uid           | member's user ID                        |
| displayName   | member's name                           |
| menuItemId    | selected menu item ID                   |
| price         | item price                              |
| quantity      | item quantity                           |
| addedBy       | user ID of the member that add the item |
| addedByName   | name of the member that add the item    |
| createdAt     | order creation time                     |

#### Security Rules

- users must sign in to create or join group order
- group name required when creating a group
- need valid joining code to join a group
- only group members can view the member list and shared items
- only the group organiser can close the group order
- members can add items while the group order is open only and each item must have quantity 1
- items and member records cannot be updated or deleted
- users can only access their own group order history

### Allergens & Halal Info (2413997)

Shop: Chowder Fed  
Feature folder: `src/features/AllergensHalal`

The Allergens & Halal Info feature allows students to view halal status and allergen information for individual menu items. Shop owners can manage food information to help students make informed food choices.

#### Main Functionalities

- View halal status for each menu item
- View allergen information and additional food notes
- Select individual menu items to manage food information
- Set halal status from four available options
- Select multiple allergens for each menu item
- Add and update additional food notes
- Save and retrieve food information using Firestore

#### Firestore Data Structure

Food information is stored under:
`menuInformation/{menuItemId}`

| Field | Description |
| ----- | ----------- |
| vendorId | Unique ID of the shop |
| menuItemId | Unique ID of the menu item |
| halalStatus | Halal status of the menu item |
| allergens | List of allergens in the menu item |
| notes | Additional food information |
| updatedAt | Latest update timestamp |

#### Security Rules

- Only authenticated users can view food information
- Only the shop owner or admin can add or update food information
- The menu item ID must match the document ID when creating food information
- Halal status must be one of the four allowed values
- Allergens must be stored as a list
- Additional notes must be stored as a string
- Vendor ID and menu item ID cannot be changed when updating food information
