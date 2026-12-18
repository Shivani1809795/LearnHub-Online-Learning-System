# LearnHub – Online Learning Management System

LearnHub is a full-stack online learning management system that allows students to explore courses, enroll in courses, watch lessons, download study materials, and track their learning progress. Instructors can manage courses and lessons, while administrators can monitor users, courses, and enrollments.

## Features

### Student Features
- Student registration and login.
- Browse and explore available courses.
- View detailed course information.
- Enroll in courses.
- Access lessons and YouTube video content.
- Download PDF study materials.
- Mark lessons as completed.
- Track course learning progress.

### Instructor Features
- Instructor login and dashboard.
- Create, edit, and delete courses.
- Manage course lessons.
- Add YouTube video URLs.
- Upload and manage PDF materials.
- View student enrollments.
- Monitor student learning progress.

### Admin Features
- Admin dashboard.
- View total users, courses, and enrollments.
- View registered students and instructors.
- View available courses.
- Monitor course enrollments.

## Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- Axios
- React Router DOM

### Backend
- Python
- Django
- Django REST Framework
- Django REST Framework Simple JWT

### Database
- MySQL

### Tools
- Visual Studio Code
- Git
- GitHub
- Postman

## Project Structure

```text
LearnHub/
│
├── backend/
│   ├── accounts/
│   ├── courses/
│   ├── enrollments/
│   ├── learning/
│   ├── config/
│   ├── manage.py
│   └── .env
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Shivani1809795/LearnHub-Online-Learning-System.git
cd LearnHub-Online-Learning-System
```

### 2. Backend Setup

Open a terminal:

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install django djangorestframework djangorestframework-simplejwt django-cors-headers mysqlclient python-decouple Pillow
```

Configure your environment variables in a `.env` file inside the backend folder. Add your own database credentials and Django secret key.

Example:

```env
SECRET_KEY=your_django_secret_key
DEBUG=True
DB_NAME=learning_management_db
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_HOST=localhost
DB_PORT=3306
```

Create the MySQL database:

```sql
CREATE DATABASE learning_management_db;
```

Run migrations:

```bash
python manage.py migrate
```

Create an administrator account:

```bash
python manage.py createsuperuser
```

Start the Django server:

```bash
python manage.py runserver
```

Backend URL: https://learnhub-backend-w8i1.onrender.com/

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: http://localhost:5173/

## Authentication

LearnHub uses JWT (JSON Web Token) authentication to secure API requests and provide role-based access for students, instructors, and administrators.

## Future Enhancements

- Online payment integration.
- Course ratings and reviews.
- Course completion certificates.
- Email notifications.
- Cloud-based deployment.

## Project Purpose

This project was developed to gain practical experience in full-stack web development, REST API integration, authentication, database management, and frontend-backend communication.

## Author

**Shivani Suryapelli**

GitHub: https://github.com/Shivani1809795

---

⭐ If you find this project useful, feel free to explore the repository.
