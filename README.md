# s2-hushushus · Section 2 · Group 06

Live: https://s2-hushushus.web.app

| Matric  | Role       | Shop             | Feature               | Branch                    | Folder                        |
| ------- | ---------- | ---------------- | --------------------- | ------------------------- | ----------------------------- |
| 2416428 | Setup lead | Qieyy Restaurant | Queue Estimator       | feature-queueestimator    | src/features/queueestimator   |
| 2418002 | Member     | Bulan Brew       | Favorites             | feature-favorites         | src/features/favorites        |
| 2419572 | Member     | Crave Corner     | Ratings & Reviews     | feature-ratingsandreviews | src/features/ratingandreviews |
| 2413110 | Member     | Yumsjom          | Group Orders          | feature-grouporder        | src/features/grouporder       |
| 2413997 | Member     | Chowder Fed      | Allergen & Halal Info | AllergensHalal            | src/features/AllergensHalal   |

## Features

### Queue Estimator (2416428)

### Favorites (2418002)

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

### Allergens & Halal Info (2413997)
