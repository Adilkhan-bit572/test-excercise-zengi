# CLAUDE.md

## Project

This project is an MVP CRM for a small nail salon.

The salon has:
- one administrator (owner)
- three nail technicians (masters)
- many clients

The main goal is **to manage appointments** and replace a paper notebook.

This is **NOT** an enterprise CRM. Simplicity is the highest priority.

---

# Business Context

Current problems:

- appointments are stored in a paper notebook
- clients contact the salon through WhatsApp and Instagram
- administrator manually creates appointments
- double bookings happen frequently
- masters do not always know their schedule
- clients sometimes cancel or don't show up
- empty appointment slots lead to lost revenue

The application should solve these problems with the smallest amount of functionality possible.

---

# User Roles

## Admin

The salon owner.

Can:

- manage appointments
- manage clients
- manage masters
- create users
- edit users
- delete users
- see every appointment

---

## Master

Can:

- log in
- view own appointments
- create appointments
- edit appointments
- cancel appointments
- mark appointment as completed
- mark client as no-show

Cannot:

- manage users
- delete users
- access admin-only pages

---

# MVP Features

Authentication

- Login
- Logout
- JWT Authentication

Appointments

- List appointments
- Create appointment
- Edit appointment
- Cancel appointment
- Complete appointment
- Mark no-show

Clients

- List
- Search
- Create
- Edit

Users

- List
- Create
- Edit
- Delete

Dashboard

- Today's appointments
- Upcoming appointments

Profile

- View current user
- Logout

---

# Tech Stack

Frontend

- React
- TypeScript
- Vite
- TanStack Router
- TanStack Query
- TailwindCSS
- shadcn/ui
- Hey API generated client

Backend

- FastAPI
- PostgreSQL

---

# API

The frontend MUST use the generated Hey API client.

Do NOT write fetch() or axios manually unless absolutely necessary.

Always use TanStack Query for server state.

---

# Routing

Routes:

/login

/dashboard

/appointments

/clients

/users

/profile

All routes except /login are protected.

Users page is admin-only.

---

# Folder Structure

src/

- api/
- components/
- features/
- hooks/
- lib/
- routes/
- styles/
- types/

Use feature-based organization whenever possible.

---

# UI

Use shadcn/ui components.

The design should be:

- minimal
- clean
- responsive
- business oriented

Avoid fancy animations.

Prefer usability over visual effects.

---

# State Management

Do not introduce Redux, Zustand or MobX.

Use:

- TanStack Query for server state
- React state for local UI state
- Context only for authentication

---

# Forms

Use:

- React Hook Form
- Zod

Every form must have validation.

---

# Code Style

Prefer:

- small reusable components
- composition over inheritance
- strict TypeScript
- no duplicated code
- custom hooks for business logic
- feature-based organization

Keep components under ~200 lines whenever practical.

---

# Error Handling

Every mutation should:

- display toast notification
- invalidate queries
- handle loading state
- handle error state

Pages should display:

- loading skeleton
- empty state
- error state

---

# UX

Every destructive action should require confirmation.

Dialogs should be used for:

- Create Appointment
- Edit Appointment
- Create Client
- Edit Client
- Create User

Never navigate to separate pages for simple CRUD operations.

---

# Scope

This is an MVP.

Do NOT implement:

- payments
- inventory
- accounting
- analytics
- online booking
- WhatsApp integration
- Instagram integration
- notifications
- calendars
- drag-and-drop scheduling

Focus only on appointment management.

Simple is better than feature-rich.

# Development Rules

Before implementing a feature:

1. Understand the existing architecture.
2. Reuse existing components whenever possible.
3. Avoid creating duplicate abstractions.
4. Keep the implementation consistent with the current codebase.
5. Prefer modifying existing code over introducing parallel solutions.
6. Keep the code production-ready and maintainable.
7. Do not leave TODOs or placeholder implementations unless explicitly requested.