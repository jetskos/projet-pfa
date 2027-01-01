<div align="center">

# 🛠️ GMAO — IT Maintenance & Intervention Management System

**Full-Stack Computerized Maintenance Management Platform (PFA)**  
*Streamlining incident ticketing, smart technician assignment, preventive maintenance, spare parts inventory, and automated PDF reporting.*

[![Java](https://img.shields.io/badge/Java-17-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)](https://www.oracle.com/java/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.0.5-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-19.2.5-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0+-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![JWT](https://img.shields.io/badge/Auth-JWT%20(JJWT%200.11.5)-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)](https://jwt.io/)
[![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3.8-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white)](https://getbootstrap.com/)

</div>

---

## 📖 Table of Contents

1. [Overview](#-overview)
2. [Tech Stack](#-tech-stack)
3. [Features by Role](#-features-by-role)
4. [System Architecture](#-system-architecture)
5. [Database Entity-Relationship Diagram](#-database-entity-relationship-diagram)
6. [Intervention & Approval Workflow](#-intervention--approval-workflow)
7. [Project Structure](#-project-structure)
8. [REST API Reference](#-rest-api-reference)
9. [Frontend Routes](#-frontend-routes)
10. [Installation & Execution](#-installation--execution)
11. [Default Seeded Accounts](#-default-seeded-accounts)
12. [Domain Enums](#-domain-enums)

---

## 🎯 Overview

This project is a full-stack **GMAO (Gestion de Maintenance Assistée par Ordinateur)** web application designed to digitize and automate IT and infrastructure maintenance operations.

It connects four distinct organizational roles—**Administrateur**, **Responsable**, **Technicien**, and **Demandeur**—within a secure, JWT-authenticated environment featuring:
- **Corrective Maintenance:** End-to-end ticketing from incident reporting to technician dispatch and manager approval.
- **Smart Technician Recommendations:** Automated technician matching based on equipment type (`SERVEUR`, `RESEAU`, `CLIMATISATION`, etc.) and availability.
- **Preventive Maintenance:** Recurring maintenance planning with proactive alert tracking.
- **Spare Parts Inventory:** Stock tracking for replacement hardware components (`PieceRechange`).
- **Automated PDF Generation:** Server-side generation of downloadable intervention reports via **Apache PDFBox**.
- **Real-Time Notifications & Analytics:** Role-tailored dashboards with interactive **Chart.js** visualizations and a **React Big Calendar** schedule view.

---

## 🧰 Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | Java 17, Spring Boot `4.0.5`, Spring Web, Spring Data JPA, Spring Security, Lombok |
| **Authentication** | Stateless JWT (`io.jsonwebtoken:jjwt` `0.11.5`) + BCrypt Password Encoding |
| **PDF Engine** | Apache PDFBox `2.0.29` (`PdfService`) |
| **Database** | MySQL (`mysql-connector-j`, Hibernate `ddl-auto=update`, auto-schema creation) |
| **Frontend** | React `19.2.5`, React Router DOM `7.14.1`, Axios `1.15.0` |
| **UI & Visualizations** | Bootstrap `5.3.8`, Lucide React, Chart.js `4.5.1` (`react-chartjs-2`), React Big Calendar, OGL (`CircularGallery`), i18next |
| **Build Tools** | Maven Wrapper (`mvnw`), Create React App (`react-scripts` `5.0.1`) |

---

## ✨ Features by Role

### 🛡️ Administrateur
- **System Dashboard (`/admin`):** High-level platform overview and user metrics.
- **User Management (`/admin/utilisateurs`):** Create, edit, and delete accounts across all roles (`ADMINISTRATEUR`, `RESPONSABLE`, `TECHNICIEN`, `DEMANDEUR`).
- **System Settings (`/admin/systeme`):** Platform-level configuration panel.

### 📋 Responsable (Maintenance Manager)
- **Supervision Dashboard (`/responsable/supervision`):** Monitor incoming incident requests, active interventions, and KPIs.
- **Smart Dispatch:** Request recommended technicians (`/api/interventions/recommandations/{idDemande}`) and assign corrective missions.
- **IT Asset Management (`/responsable/parc`):** Full CRUD for hardware inventory (`Equipement`) including reference, type, location, state, and commissioning date.
- **Preventive Maintenance (`/responsable/preventif`):** Schedule preventive maintenance plans and monitor upcoming alerts.
- **Report Validation & PDF Export (`/responsable/rapports`):** Review technician reports, approve completed interventions, and download official PDFs.

### 🔧 Technicien
- **Missions Dashboard (`/technicien/missions`):** View assigned corrective and preventive tasks, open detailed intervention modals, and submit completion reports.
- **Intervention Calendar (`/technicien/calendrier`):** Interactive calendar view powered by `react-big-calendar`.
- **Spare Parts Inventory (`/technicien/inventaire`):** Manage stock quantities of replacement parts (`PieceRechange`).

### 👤 Demandeur (Requester)
- **Submit Request (`/demandeur/nouveau`):** Report equipment failures with descriptions and target hardware selection.
- **Request Tracking (`/demandeur/suivi`):** Track real-time ticket lifecycle (`NOUVEAU` → `EN_ATTENTE` → `PLANIFIE` → `TERMINE`).

### 🌐 Shared Capabilities
- **Notifications Center (`/notifications`):** View unread/all notifications and mark individual or all alerts as read.
- **User Profile (`/profil`):** View personal details and securely update account passwords.

---

## 🏗️ System Architecture

```mermaid
flowchart TB
    subgraph Client ["Frontend — React 19 SPA (localhost:3000)"]
        direction LR
        Pages["18 Role-Specific Pages\n(Admin, Responsable, Technicien, Demandeur)"]
        Guard["GuardedRoute\n(JWT Check)"]
        Axios["Axios Instance\n(src/services/api.js)\nBearer Token Interceptor"]
        Pages --> Guard --> Axios
    end

    subgraph Backend ["Backend — Spring Boot 4.0.5 API (localhost:8080/api)"]
        direction TB
        CORS["CORS Filter\n(Origin: localhost:3000)"]
        JWT["JwtAuthenticationFilter\n(Stateless Security)"]
        Controllers["REST Controllers\n(9 Controller Groups)"]
        Services["Business Services\n(Auth, Demande, Intervention,\nPreventive, Rapport, Notification)"]
        PDF["PdfService\n(Apache PDFBox)"]
        Repos["Spring Data JPA\nRepositories (9 DAOs)"]
        Seeder["DataSeeder\n(CommandLineRunner)"]

        CORS --> JWT --> Controllers --> Services
        Services --> PDF
        Services --> Repos
        Seeder --> Repos
    end

    DB[("MySQL Database\n(maintenance2)")]

    Axios <-->|"REST / JSON + Authorization: Bearer <JWT>"| CORS
    Repos <-->|"Hibernate / JDBC"| DB
```

---

## 🗄️ Database Entity-Relationship Diagram

```mermaid
erDiagram
    UTILISATEUR ||--o{ NOTIFICATION : receives
    UTILISATEUR ||--|| ADMINISTRATEUR : "inherits"
    UTILISATEUR ||--|| DEMANDEUR : "inherits"
    UTILISATEUR ||--|| RESPONSABLE : "inherits"
    UTILISATEUR ||--|| TECHNICIEN : "inherits"

    DEMANDEUR ||--o{ DEMANDE : creates
    EQUIPEMENT ||--o{ DEMANDE : concerns
    EQUIPEMENT ||--o{ MAINTENANCE_PREVENTIVE : scheduled_for

    DEMANDE ||--o| INTERVENTION : generates
    TECHNICIEN ||--o{ INTERVENTION : assigned_to
    RESPONSABLE ||--o{ INTERVENTION : dispatches
    INTERVENTION }o--o{ PIECE_RECHANGE : uses
    INTERVENTION ||--o| RAPPORT : produces
```

---

## 🔄 Intervention & Approval Workflow

```mermaid
sequenceDiagram
    actor D as Demandeur
    actor R as Responsable
    actor T as Technicien
    participant API as Spring Boot API
    participant PDF as PdfService (PDFBox)

    D->>API: POST /api/demandes (Report Issue)
    API-->>R: Notification (New Demande)

    R->>API: GET /api/interventions/recommandations/{idDemande}
    API-->>R: Ranked TechnicienRecommandeDto List

    R->>API: POST /api/interventions/affecter
    API-->>T: Notification (New Mission Assigned)

    T->>API: GET /api/interventions/mes-missions/{idTechnicien}
    T->>API: PUT /api/pieces/{id} (Update Spare Parts Stock)
    T->>API: POST /api/rapports/soumettre (Submit Report)
    API-->>R: Notification (Report Pending Approval)

    R->>API: PATCH /api/rapports/{id}/approuver
    API-->>D: Notification (Request Resolved)

    R->>API: GET /api/interventions/{id}/pdf
    API->>PDF: Render Intervention Report PDF
    PDF-->>R: application/pdf Download
```

---

## 📁 Project Structure

```text
projet-pfa/
├── backend/                                      # Spring Boot 4.0.5 (Java 17 / Maven)
│   ├── pom.xml
│   ├── mvnw / mvnw.cmd
│   └── src/main/
│       ├── java/chargeur/backend/
│       │   ├── BackendApplication.java           # Application Entry Point
│       │   ├── Config/
│       │   │   ├── Auth/
│       │   │   │   └── JwtAuthenticationFilter.java
│       │   │   ├── Security/
│       │   │   │   ├── ApplicationConfig.java
│       │   │   │   └── SecurityConfig.java       # Stateless JWT & CORS Config
│       │   │   └── Seeder/
│       │   │       └── DataSeeder.java           # Auto-populates initial DB data
│       │   ├── controllers/                      # 9 REST API Controllers
│       │   ├── Dao/                              # 9 Spring Data JPA Repositories
│       │   ├── Dto/                              # Auth, Demande, Intervention, Rapport, User DTOs
│       │   ├── enums/                            # Priorite, StatutDemande, StatutIntervention, TypeIntervention, TypeRole
│       │   ├── Model/                            # JPA Entities (Users, Demande, Equipement, Intervention, Rapport, Notification)
│       │   ├── service/                          # Business Logic + JwtService & AuthenticationService
│       │   └── util/
│       │       └── PdfService.java               # Apache PDFBox Report Generator
│       └── resources/
│           └── application.properties            # MySQL & Hibernate Configuration
│
└── frontend/                                     # React 19.2.5 SPA
    ├── package.json
    ├── public/
    └── src/
        ├── App.js                                # Central Router & Guarded Routes
        ├── services/
        │   └── api.js                            # Axios Client + JWT Interceptor
        ├── components/                           # NavBar, GuardedRoute, InterventionModal, StatusBadge, CircularGallery, etc.
        └── pages/                                # 18 Role-Specific & Shared Views
```

---

## 🌐 REST API Reference

Base URL: `http://localhost:8080`  
*All endpoints except `/api/auth/**` require the `Authorization: Bearer <JWT>` header.*

| Module | Method | Endpoint | Description |
| :--- | :--- | :--- | :--- |
| **Auth** | `POST` | `/api/auth/login` | Authenticate user and return JWT token |
| **Users** | `GET` | `/api/utilisateurs/tous` | List all users |
| | `POST` | `/api/utilisateurs/creer` | Create a new user account |
| | `PUT` | `/api/utilisateurs/{id}` | Update user information |
| | `DELETE` | `/api/utilisateurs/{id}` | Delete a user account |
| | `GET` | `/api/utilisateurs/techniciens` | List all technicians |
| | `GET` | `/api/utilisateurs/profil/{id}` | Retrieve user profile |
| | `PUT` | `/api/utilisateurs/profil/{id}/mot-de-passe` | Change user password |
| **Requests** | `POST` | `/api/demandes` | Submit a new maintenance request |
| | `GET` | `/api/demandes` | List all maintenance requests |
| | `GET` | `/api/demandes/utilisateur/{id}` | List requests created by a specific user |
| **Equipment** | `GET` | `/api/equipements/tous` | List all IT equipment |
| | `POST` | `/api/equipements/ajouter` | Add new equipment |
| | `PUT` | `/api/equipements/{id}` | Update equipment details |
| | `DELETE` | `/api/equipements/{id}` | Remove equipment |
| **Interventions** | `POST` | `/api/interventions/affecter` | Create and assign an intervention |
| | `GET` | `/api/interventions/{id}` | Get intervention details |
| | `GET` | `/api/interventions/mes-missions/{idTechnicien}` | Get missions assigned to a technician |
| | `GET` | `/api/interventions/recommandations/{idDemande}` | Get recommended technicians for a request |
| | `GET` | `/api/interventions/{id}/pdf` | Download intervention report as PDF |
| **Preventive** | `POST` | `/api/maintenance-preventive/planifier` | Schedule a preventive maintenance task |
| | `GET` | `/api/maintenance-preventive/alertes` | Fetch upcoming preventive alerts |
| | `GET` | `/api/maintenance-preventive/mes-missions/{idTechnicien}` | Get preventive tasks for a technician |
| **Spare Parts** | `GET` | `/api/pieces` | List all spare parts |
| | `POST` | `/api/pieces` | Add a new spare part |
| | `PUT` | `/api/pieces/{id}` | Update spare part stock/details |
| | `DELETE` | `/api/pieces/{id}` | Delete a spare part |
| **Reports** | `POST` | `/api/rapports/soumettre` | Submit a technician intervention report |
| | `GET` | `/api/rapports/tous` | List all reports |
| | `PATCH` | `/api/rapports/{id}/approuver` | Approve a submitted report |
| **Notifications** | `GET` | `/api/notifications/non-lues/{idUtilisateur}` | Get unread notifications |
| | `GET` | `/api/notifications/toutes/{idUtilisateur}` | Get all notifications for a user |
| | `PATCH` | `/api/notifications/{id}/lire` | Mark one notification as read |
| | `PATCH` | `/api/notifications/tout-lire/{idUtilisateur}` | Mark all notifications as read |

---

## 🧭 Frontend Routes

| Role | Route | Component |
| :--- | :--- | :--- |
| **Public** | `/login` | `Login` |
| **Administrateur** | `/admin` | `DashboardAdmin` |
| | `/admin/utilisateurs` | `GestionUtilisateurs` |
| | `/admin/systeme` | `ParametresSysteme` |
| **Responsable** | `/responsable` | `WelcomeResponsable` |
| | `/responsable/supervision` | `DashboardResponsable` |
| | `/responsable/parc` | `ParcInformatique` |
| | `/responsable/rapports` | `RapportsResponsable` |
| | `/responsable/preventif` | `MaintenancePreventive` |
| **Technicien** | `/technicien` | `WelcomeTechnicien` |
| | `/technicien/missions` | `TechnicienDashboard` |
| | `/technicien/inventaire` | `InventaireTechnicien` |
| | `/technicien/calendrier` | `TechnicienCalendrier` |
| **Demandeur** | `/demandeur` | `WelcomeDemandeur` |
| | `/demandeur/nouveau` | `DashboardDemandeur` |
| | `/demandeur/suivi` | `SuiviDemandeur` |
| **Shared** | `/notifications` | `PageNotifications` |
| | `/profil` | `Profil` |

---

## 🚀 Installation & Execution

### Prerequisites
- **Java JDK 17**
- **Node.js 18+** & **npm**
- **MySQL Server** running on `localhost:3306`

---

### 1. Clone the Repository
```bash
git clone https://github.com/jetskos/projet-pfa.git
cd projet-pfa
```

---

### 2. Database Setup (MySQL)
Ensure your local MySQL server is running (e.g., via XAMPP, WAMP, Laragon, or MySQL Service).  
The database `maintenance2` is **automatically created on startup** via `createDatabaseIfNotExist=true`.

If your MySQL credentials differ from the defaults (`root` with an empty password), update `backend/src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/maintenance2?createDatabaseIfNotExist=true&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=YOUR_PASSWORD
```

---

### 3. Run the Backend (Spring Boot)

**Windows (PowerShell / CMD):**
```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

**Linux / macOS:**
```bash
cd backend
chmod +x mvnw
./mvnw spring-boot:run
```

> The API starts on **`http://localhost:8080`**.  
> On the first launch (empty database), `DataSeeder` automatically creates sample users, equipment, requests, and spare parts.

---

### 4. Run the Frontend (React)

Open a new terminal window:
```bash
cd frontend
npm install
npm start
```

> The application opens automatically at **`http://localhost:3000`**.

---

### 5. Production Build Commands

**Package Backend JAR:**
```bash
cd backend
./mvnw clean package -DskipTests
java -jar target/backend-0.0.1-SNAPSHOT.jar
```

**Build Frontend Production Bundle:**
```bash
cd frontend
npm run build
```

---

## 🔐 Default Seeded Accounts

On first startup, `DataSeeder.java` initializes the following test accounts (all passwords are **`123456`**):

| Role | Name | Email | Password | Specialty / Department |
| :--- | :--- | :--- | :--- | :--- |
| **ADMINISTRATEUR** | Admin System | `admin@emsi.ma` | `123456` | System Administration |
| **RESPONSABLE** | Ahmed El Fassi | `ahmed.responsable@emsi.ma` | `123456` | Maintenance Manager |
| **RESPONSABLE** | Hassan Mennani | `hassan.responsable@emsi.ma` | `123456` | Maintenance Manager |
| **TECHNICIEN** | Martin Dubois | `martin.technicien@emsi.ma` | `123456` | `SERVEUR` |
| **TECHNICIEN** | Youssef Chraibi | `youssef.technicien@emsi.ma` | `123456` | `RESEAU` |
| **TECHNICIEN** | Sophie Lafarge | `sophie.technicien@emsi.ma` | `123456` | `CLIMATISATION` |
| **DEMANDEUR** | Karim Benali | `karim.benali@emsi.ma` | `123456` | Département Informatique |
| **DEMANDEUR** | Sara Alaoui | `sara.alaoui@emsi.ma` | `123456` | Ressources Humaines |

---

## 🏷️ Domain Enums

| Enum | Values |
| :--- | :--- |
| `TypeRole` | `ADMINISTRATEUR`, `RESPONSABLE`, `TECHNICIEN`, `DEMANDEUR` |
| `Priorite` | `URGENTE`, `HAUTE`, `NORMALE`, `BASSE` |
| `StatutDemande` | `NOUVEAU`, `EN_ATTENTE`, `PLANIFIE`, `TERMINE` |
| `StatutIntervention` | `A_FAIRE`, `EN_COURS`, `TERMINE`, `CLOTUREE`, `ANNULEE` |
| `TypeIntervention` | `CORRECTIVE`, `PREVENTIVE` |
