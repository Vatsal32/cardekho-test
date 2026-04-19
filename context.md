# Context: Car Recommendation Engine - Dataset & Seeding Architecture

**System Objective:** Automatically initialize a PostgreSQL database using the CarDekho Used Car CSV dataset on the first Docker container startup. The system must clean raw string data into queryable numeric formats and inject two synthetic fields (safety ratings and user reviews) using Faker.js.

---

## 1. The Dataset (CarDekho + Synthetic Data)

The database consists of a single `used_cars` table. The seeder must map 14 fields directly from the CSV and mock 2 additional fields on the fly.

### A. Raw CSV Fields (Must be parsed and cleaned)
* `serial_no` (Number): Primary key from CSV (use as internal reference, keep UUID as DB primary key).
* `car_name` (String): Full name (e.g., "Maruti Swift Dzire VDI").
* `brand` (String): Maker (e.g., "Maruti", "Hyundai").
* `model` (String): Exact model.
* `seller_type` (String): e.g., "Individual", "Dealer".
* `fuel_type` (String): e.g., "Petrol", "Diesel", "CNG".
* `transmission_type` (String): e.g., "Manual", "Automatic".
* `vehicle_age` (Number): Years since purchase.
* `seats` (Number): Seating capacity.
* `km_driven` (Number): Total distance driven.
* `selling_price` (Number): Price in INR.
* **Requires Regex/Cleaning:**
  * `mileage` (Float): Raw CSV includes text like "23.4 kmpl". Must strip text and parse as float.
  * `engine` (Integer): Raw CSV includes text like "1248 CC". Must strip text and parse as integer.
  * `max_power` (Float): Raw CSV includes text like "74 bhp". Must strip text and parse as float.

### B. Synthetic Fields (Generated via @faker-js/faker)
* `safety_ratings` (Integer): Random number between 2 and 5.
* `user_reviews` (String): A short mocked sentence.
  * *Crucial Logic:* The seeder must randomly inject specific algorithm target words into this text (e.g., `"reliable"`, `"fun to drive"`, `"cheap maintenance"`, `"comfortable"`) so the backend scoring SQL has text to successfully match against.

---

## 2. Seeding Logic & Automation

The seeding process must be built inside a NestJS service (`SeedService`) and execute automatically.

### A. Lifecycle Hook
* Use NestJS's `OnApplicationBootstrap` interface.
* **Safeguard:** Before reading the CSV, the service must run `SELECT COUNT(*)` on the `used_cars` table. If the count is > 0, the script must abort and log "Database already seeded" to prevent duplicating the dataset every time Docker restarts.

### B. Parsing Strategy
* Use the `csv-parser` package and `fs.createReadStream` to read the file asynchronously.
* File location: The CSV will be stored at `./data/cardekho.csv` relative to the project root.

### C. Database Insertion
* Use TypeORM's `.save()` method.
* **Performance Constraint:** Do not save rows one-by-one, as thousands of individual inserts will crash the connection. Batch the entities into an array and save them in chunks (e.g., `{ chunk: 1000 }`) using TypeORM's chunking options.

---

## 3. Directory Structure for Docker

To ensure the seed file works inside the Dockerized environment, the project must adhere to this file structure:

```text
/backend (NestJS Root)
 ├── /src
 │    ├── /seed
 │    │    └── seed.service.ts
 │    ├── /entities
 │    │    └── used-car.entity.ts
 │    └── app.module.ts
 ├── /data
 │    └── cardekho.csv    <-- Must be copied into Docker image
 ├── Dockerfile           <-- Must include `COPY ./data ./data`
 ├── package.json
 └── docker-compose.yml

# Car Recommendation Engine - Questionnaire & DB Mapping

**System Objective:** Build a recommendation wizard that takes user inputs from plain-English lifestyle questions and maps them to a database to return a shortlist of cars.

**Available Database Fields:**
 * `serial_no`: Basic Numeric serial number.
 * `car_name`: Car's Full name, which includes brand and specific model name.
 * `brand`: Brand Name of the particular car.
 * `model`: Exact model name of the car of a particular brand.
 * `seller_type`: Which Type of seller is selling the used car
 * `fuel_type`: Fuel used in the used car, which was put up on sale.
 * `transmission_type`: Transmission used in the used car, which was put on sale.
 * `vehicle_age`: The count of years since car was bought.
 * `mileage`: It is the number of kilometer the car runs per litre.
 * `engine`: It is the engine capacity in cc(cubic centimeters)
 * `max_power`: Max power it produces in BHP.
 * `seats`: Total number of seats in car.
 * `km_driven`: Total distance the car has been driven in km.
 * `selling_price`: The sale price which was put up on website in INR.
 * `safety_ratings`: The safety rating stars given by the user out of 5.
 * `user_reviews`: A simple small text based review written by the user.

---

## 1. Budget Constraint
**Question:** "What is your comfortable budget?"
* **UI Component:** Range Slider or Min/Max Number Inputs + Optional Checkbox.
* **Choices / Inputs:**
    * `min_budget` and `max_budget` values.
    * Checkbox: "I am open to stretching my budget by 10%."
* **DB Mapping:** * Filter the `prices` field (e.g., `prices >= min_budget AND prices <= max_budget`).
    * If the checkbox is true, apply a 1.1x multiplier to `max_budget`.

## 2. Passenger & Space Requirements
**Question:** "Who usually travels in this car?"
* **UI Component:** Single-select Radio Buttons or Cards.
* **Choices & Logic:**
    * "Just me / Me and my partner (1-2 people)" -> **Action:** No strict minimum constraint on seating.
    * "A family of 3-4" -> **Action:** Query `specs` for `Seating Capacity >= 4`.
    * "A large family (5+ people)" -> **Action:** Query `specs` for `Seating Capacity >= 6`.
    * "I often travel with lots of luggage/equipment" -> **Action:** Sort by `specs` -> `Boot Space (Liters)` in descending order.

## 3. Body Style Affinity
**Question:** "Which car shape catches your eye the most?"
* **UI Component:** Image Cards / Icon Grid (Single or Multi-select).
* **Choices & Logic:**
    * "Hatchback" -> **Action:** Filter `specs` -> `Body Type == 'Hatchback'`.
    * "Sedan" -> **Action:** Filter `specs` -> `Body Type == 'Sedan'`.
    * "SUV" -> **Action:** Filter `specs` -> `Body Type == 'SUV'`.
    * "MUV" -> **Action:** Filter `specs` -> `Body Type == 'MUV'`.
    * "Open to anything" -> **Action:** Apply no body type filter.

## 4. Driving Environment
**Question:** "What does your daily driving look like?"
* **UI Component:** Single-select List.
* **Choices & Logic:**
    * "Heavy city traffic" -> **Action:** Prioritize/Weight `specs` -> `Transmission == 'Automatic'`.
    * "Short city commutes" -> **Action:** Filter/Weight `specs` -> `Fuel Type IN ('Petrol', 'EV')`.
    * "Long daily highway commutes" -> **Action:** Filter/Weight `specs` -> `Fuel Type == 'Diesel'` OR high engine capacity.

## 5. Performance vs. Economy
**Question:** "What is your priority when hitting the gas pedal?"
* **UI Component:** Single-select List.
* **Choices & Logic:**
    * "Keep my fuel bills as low as possible" -> **Action:** Sort by `mileage` DESC or Filter `specs` -> `Fuel Type IN ('CNG', 'EV')`.
    * "A balanced, everyday drive" -> **Action:** Standard query, no strict weighting.
    * "I want power and quick acceleration" -> **Action:** Sort by `specs` -> `BHP / Max Power` DESC (ignore mileage).

## 6. Safety Priorities
**Question:** "How important is a certified safety rating to you?"
* **UI Component:** Single-select List.
* **Choices & Logic:**
    * "Top priority (4 or 5 stars)" -> **Action:** Filter `safety ratings` `>= 4`.
    * "Important, but balanced" -> **Action:** Filter `safety ratings` `>= 3`.
    * "Not a major deciding factor" -> **Action:** Apply no safety rating filter.

## 7. Dealbreaker Features
**Question:** "Are there any features you *must* have?"
* **UI Component:** Multi-select Checkboxes or Toggle Pills.
* **Choices & Logic:**
    * Options: `Automatic Transmission`, `Sunroof`, `Touchscreen Infotainment`, `Rear AC Vents`, `6 Airbags`, `Reverse Camera`.
    * **Action:** For every selected feature, apply an `AND` filter checking for its presence in the `specs` object of the specific `variants`.

## 8. Ownership Experience (Tie-Breaker)
**Question:** "What matters most to you from an ownership perspective?"
* **UI Component:** Single-select List.
* **Choices & Logic:**
    * "Proven reliability and cheap maintenance" -> **Action:** Query `user reviews` for keywords (`reliable`, `cheap`, `maintenance`) or prioritize specific highly-rated `makes`.
    * "A premium, comfortable cabin" -> **Action:** Query `user reviews` for (`comfort`, `premium`, `plush`).
    * "Fun and engaging driving dynamics" -> **Action:** Query `user reviews` for (`handling`, `fun`, `driver`, `dynamics`).


# Car Recommendation Engine - Normalized PostgreSQL Implementation

**System Objective:** Implement the weighted scoring algorithm using a NestJS service and a normalized PostgreSQL database.

## 1. Database Schema Assumptions (Normalized)
Since we are skipping `JSONB`, the `variants` table (or joined `specs` table) will explicitly define attributes as columns.
* **Numeric/Text Columns:** `price`, `mileage`, `safety_rating`, `engine_displacement`, `bhp`.
* **Categorical Columns (Enums or Varchars):** `body_type`, `transmission`, `fuel_type`.
* **Feature Flags (Booleans):** `has_sunroof`, `has_touchscreen`, `has_rear_ac`, `has_6_airbags`, `has_reverse_camera`.

## 2. The SQL Strategy: Common Table Expressions (CTEs)
With normalized columns, the `WHERE` clause for dealbreakers becomes a series of boolean checks, and the `CASE WHEN` scoring logic directly references standard columns.

### Example SQL Structure (Raw Query Concept)
```sql
WITH FilteredCars AS (
    SELECT 
        v.id, v.make, v.model, v.variant_name, v.price, v.mileage, v.body_type,
        -- Calculate Dynamic Score
        (
            -- Body Style Match
            CASE WHEN v.body_type = :userBodyType THEN 20 ELSE 0 END +
            
            -- Transmission Match
            CASE WHEN v.transmission = :userTransmission THEN 15 ELSE 0 END +
            
            -- Budget Proximity (Bonus points for being well under budget)
            CASE WHEN v.price < (:userMaxBudget * 0.8) THEN 10 ELSE 0 END
            
            -- Add other weighted conditions here...
        ) AS match_score
    FROM variants v
    WHERE 
        v.price <= :userMaxBudget 
        AND v.seating_capacity >= :userMinSeats
        AND v.safety_rating >= :userMinSafety
        
        -- Feature Dealbreakers (Only enforce if the user requested them)
        AND (:requiresSunroof = FALSE OR v.has_sunroof = TRUE)
        AND (:requiresTouchscreen = FALSE OR v.has_touchscreen = TRUE)
        AND (:requires6Airbags = FALSE OR v.has_6_airbags = TRUE)
)
SELECT * FROM FilteredCars
ORDER BY match_score DESC
LIMIT 15; -- Fetch top 15 to allow for NestJS de-duplication by model
```

# Context: Car Recommendation Engine - Frontend UI

**System Objective:** Build a React + Tailwind CSS frontend that guides a user through a human-centric questionnaire and displays a weighted shortlist of used cars retrieved from the NestJS backend.

**Tech Stack:** * React (via Vite)
* Tailwind CSS (for styling)
* Lucide React (for lightweight icons)
* Axios or native `fetch` (for API calls)

---

## 1. UI Flow & Component Architecture

The application should feel like a guided wizard rather than a complex form.

### A. The Wizard (Questionnaire Components)
Display one or two questions at a time with large, clickable cards rather than tiny radio buttons.

1. **Budget (Slider/Input):** "What is your comfortable maximum budget?"
2. **Passenger Need (Cards):** "Who usually travels with you?" (Just me/Partner -> 2 seats, Family -> 4+ seats, Large Family -> 6+ seats).
3. **Condition (Cards):** "What condition are you looking for?"
  - Almost New (Under 3 years, low KMs)
  - Well Used (Under 7 years, reliable)
  - Any condition (Best price)
4. **Daily Driving (Cards):** "What's your daily drive like?"
  - Heavy City Traffic (Prioritizes Automatics)
  - Mixed/Highway (Neutral)
5. **Priority (Cards):** "What matters most when you drive?"
  - Economy & Low Fuel Bills
  - Power & Performance
6. **Ownership Experience (Cards):** "What do you want the reviews to say?"
  - "It's incredibly reliable"
  - "It's really fun to drive"
7. **Safety (Toggle/Dropdown):** Minimum safety rating required (1-5 stars).

### B. The Results Screen
* **Loading State:** Show a skeleton loader or a spinner that says "Analyzing thousands of cars...".
* **Result Cards:** Display the top 3 to 5 vehicles returned by the API.
  * **Header:** `Brand` + `Model` + `Variant`
  * **Badges:** `Match Score %`, `Vehicle Age`, `KM Driven`
  * **Specs Row:** `Transmission`, `Fuel Type`, `Engine (CC)`, `Mileage (kmpl)`
  * **Price tag:** Bold, easily readable format (e.g., ₹5,00,000).
  * **Review Snippet:** Display the mocked `user_reviews` text dynamically in a blockquote to justify the "Ownership Experience" match.

---

## 2. API Payload & State Management

The frontend agent must collect the user's answers into a single state object and send it to the NestJS backend via a `POST /recommendations` request.

**Expected JSON Payload to API:**
```json
{
  "maxBudget": 800000,
  "minSeats": 4,
  "minSafety": 4,
  "condition": "Almost New", 
  "traffic": "Heavy", 
  "priority": "Economy", 
  "ownershipExperience": "Reliable" 
}
```