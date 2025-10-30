import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    debug: true,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false, // React already does escaping
    },
    resources: {
      en: {
        translation: {
          common: {
            submit: 'Submit',
            cancel: 'Cancel',
            loading: 'Loading...'
          },
          auth: {
            login: 'Login',
            register: 'Register',
            email: 'Email',
            password: 'Password',
            name: 'Name',
            forgotPassword: 'Forgot Password?',
            noAccount: 'Don\'t have an account?',
            alreadyAccount: 'Already have an account?',
            loginSuccess: 'Logged in successfully!',
            registerSuccess: 'Registration successful!',
            logoutSuccess: 'Logged out successfully!'
          },
          dashboard: {
            title: 'Dashboard',
            welcome: 'Welcome',
            logout: 'Logout'
          },
          taskBoard: {
            title: 'Task Board',
            addNewTask: 'Add New Task',
            noTasksHere: 'No tasks here yet. Drag tasks here or create a new one!'
          },
          taskForm: {
            createTask: 'Create New Task',
            editTask: 'Edit Task',
            title: 'Title',
            description: 'Description',
            status: 'Status',
            priority: 'Priority',
            dueDate: 'Due Date',
            saveTask: 'Save Task'
          },
          taskStatus: {
            todo: 'To Do',
            inProgress: 'In Progress',
            done: 'Done'
          },
          taskPriority: {
            low: 'Low',
            medium: 'Medium',
            high: 'High'
          },
          messages: {
            taskCreated: 'Task created successfully!',
            taskUpdated: 'Task updated successfully!',
            taskDeleted: 'Task deleted successfully!',
            taskStatusUpdated: 'Task status updated successfully!'
          },
          confirmations: {
            deleteTask: 'Are you sure you want to delete this task?'
          },
          errors: {
            fetchTasks: 'Failed to fetch tasks.',
            saveTask: 'Failed to save task.',
            deleteTask: 'Failed to delete task.',
            updateTaskStatus: 'Failed to update task status.'
          },
          notifications: {
            title: 'Push Notifications',
            description: 'Receive real-time updates and reminders directly to your browser.',
            subscribe: 'Enable Notifications',
            subscribing: 'Subscribing...',
            unsubscribe: 'Disable Notifications',
            unsubscribing: 'Unsubscribing...',
            browserNotSupport: 'Your browser does not support push notifications.',
            browserWarning: 'Push notifications are not supported in this browser.',
            alreadySubscribed: 'You are already subscribed to notifications.',
            subscriptionSuccess: 'Successfully subscribed to notifications!',
            subscriptionFailed: 'Failed to subscribe to notifications.',
            unsubscriptionSuccess: 'Successfully unsubscribed from notifications.',
            unsubscriptionFailed: 'Failed to unsubscribe from notifications.'
          },
          export: {
            title: 'Data Export',
            description: 'Export your task data to various formats.',
            exportCSV: 'Export to CSV',
            exportPDF: 'Export to PDF',
            exporting: 'Exporting...',
            csvSuccess: 'Tasks exported to CSV successfully!',
            csvFailed: 'Failed to export tasks to CSV.',
            pdfSuccess: 'Tasks exported to PDF successfully!',
            pdfFailed: 'Failed to export tasks to PDF.'
          }
        }
      },
      pl: {
        translation: {
          common: {
            submit: 'Wyślij',
            cancel: 'Anuluj',
            loading: 'Ładowanie...'
          },
          auth: {
            login: 'Zaloguj',
            register: 'Zarejestruj',
            email: 'Email',
            password: 'Hasło',
            name: 'Imię',
            forgotPassword: 'Zapomniałeś hasła?',
            noAccount: 'Nie masz konta?',
            alreadyAccount: 'Masz już konto?',
            loginSuccess: 'Zalogowano pomyślnie!',
            registerSuccess: 'Rejestracja zakończona pomyślnie!',
            logoutSuccess: 'Wylogowano pomyślnie!'
          },
          dashboard: {
            title: 'Panel główny',
            welcome: 'Witaj',
            logout: 'Wyloguj'
          },
          taskBoard: {
            title: 'Tablica zadań',
            addNewTask: 'Dodaj nowe zadanie',
            noTasksHere: 'Brak zadań. Przeciągnij zadania tutaj lub utwórz nowe!'
          },
          taskForm: {
            createTask: 'Utwórz nowe zadanie',
            editTask: 'Edytuj zadanie',
            title: 'Tytuł',
            description: 'Opis',
            status: 'Status',
            priority: 'Priorytet',
            dueDate: 'Termin',
            saveTask: 'Zapisz zadanie'
          },
          taskStatus: {
            todo: 'Do zrobienia',
            inProgress: 'W trakcie',
            done: 'Wykonane'
          },
          taskPriority: {
            low: 'Niski',
            medium: 'Średni',
            high: 'Wysoki'
          },
          messages: {
            taskCreated: 'Zadanie utworzone pomyślnie!',
            taskUpdated: 'Zadanie zaktualizowane pomyślnie!',
            taskDeleted: 'Zadanie usunięte pomyślnie!',
            taskStatusUpdated: 'Status zadania zaktualizowany pomyślnie!'
          },
          confirmations: {
            deleteTask: 'Czy na pewno chcesz usunąć to zadanie?'
          },
          errors: {
            fetchTasks: 'Nie udało się pobrać zadań.',
            saveTask: 'Nie udało się zapisać zadania.',
            deleteTask: 'Nie udało się usunąć zadania.',
            updateTaskStatus: 'Nie udało się zaktualizować statusu zadania.'
          },
          notifications: {
            title: 'Powiadomienia Push',
            description: 'Otrzymuj aktualizacje i przypomnienia w czasie rzeczywistym bezpośrednio w przeglądarce.',
            subscribe: 'Włącz powiadomienia',
            subscribing: 'Subskrybowanie...',
            unsubscribe: 'Wyłącz powiadomienia',
            unsubscribing: 'Anulowanie subskrypcji...',
            browserNotSupport: 'Twoja przeglądarka nie obsługuje powiadomień push.',
            browserWarning: 'Powiadomienia push nie są obsługiwane w tej przeglądarce.',
            alreadySubscribed: 'Jesteś już subskrybowany do powiadomień.',
            subscriptionSuccess: 'Pomyślnie zasubskrybowano powiadomienia!',
            subscriptionFailed: 'Nie udało się zasubskrybować powiadomień.',
            unsubscriptionSuccess: 'Pomyślnie anulowano subskrypcję powiadomień.',
            unsubscriptionFailed: 'Nie udało się anulować subskrypcji powiadomień.'
          },
          export: {
            title: 'Eksport danych',
            description: 'Eksportuj dane swoich zadań do różnych formatów.',
            exportCSV: 'Eksportuj do CSV',
            exportPDF: 'Eksportuj do PDF',
            exporting: 'Eksportowanie...',
            csvSuccess: 'Zadania wyeksportowano do CSV pomyślnie!',
            csvFailed: 'Nie udało się wyeksportować zadań do CSV.',
            pdfSuccess: 'Zadania wyeksportowano do PDF pomyślnie!',
            pdfFailed: 'Nie udało się wyeksportować zadań do PDF.'
          }
        }
      }
    },
  });

export default i18n;
