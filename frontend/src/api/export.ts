import api from './axiosConfig';

export const exportTasksToCSV = async (): Promise<void> => {
  const response = await api.get('/export/tasks/csv', { responseType: 'blob' });
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'tasks.csv');
  document.body.appendChild(link);
  link.click();
  link.remove();
};

export const exportTasksToPDF = async (): Promise<void> => {
  const response = await api.get('/export/tasks/pdf', { responseType: 'blob' });
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'tasks.pdf');
  document.body.appendChild(link);
  link.click();
  link.remove();
};
