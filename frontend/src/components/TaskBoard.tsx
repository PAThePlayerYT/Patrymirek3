import React, { useState, useEffect } from 'react';
import { Task, TaskStatus, TaskPriority } from '../api/types';
import { getTasks, createTask, updateTask, deleteTask } from '../api/task';
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';
import { toast } from 'react-toastify';
import TaskCard from './TaskCard';
import TaskForm from './TaskForm';
import { useTranslation } from 'react-i18next';

interface Column {
  id: TaskStatus;
  title: string;
  taskIds: string[];
}

const TaskBoard: React.FC = () => {
  const { t } = useTranslation();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [columns, setColumns] = useState<Record<TaskStatus, Column>>({
    [TaskStatus.TODO]: { id: TaskStatus.TODO, title: t('taskStatus.todo'), taskIds: [] },
    [TaskStatus.IN_PROGRESS]: { id: TaskStatus.IN_PROGRESS, title: t('taskStatus.inProgress'), taskIds: [] },
    [TaskStatus.DONE]: { id: TaskStatus.DONE, title: t('taskStatus.done'), taskIds: [] },
  });
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const fetchedTasks = await getTasks();
      setTasks(fetchedTasks);
      reorganizeTasksIntoColumns(fetchedTasks);
    } catch (error: any) {
      toast.error(error.response?.data?.message || t('errors.fetchTasks'));
    } finally {
      setLoading(false);
    }
  };

  const reorganizeTasksIntoColumns = (tasksToOrganize: Task[]) => {
    const newColumns = {
      [TaskStatus.TODO]: { id: TaskStatus.TODO, title: t('taskStatus.todo'), taskIds: [] as string[] },
      [TaskStatus.IN_PROGRESS]: { id: TaskStatus.IN_PROGRESS, title: t('taskStatus.inProgress'), taskIds: [] as string[] },
      [TaskStatus.DONE]: { id: TaskStatus.DONE, title: t('taskStatus.done'), taskIds: [] as string[] },
    };

    tasksToOrganize.forEach(task => {
      newColumns[task.status].taskIds.push(task.id);
    });

    // Sort tasks within each column (e.g., by creation date or priority)
    for (const status in newColumns) {
      const columnStatus = status as TaskStatus;
      newColumns[columnStatus].taskIds.sort((a, b) => {
        const taskA = tasksToOrganize.find(t => t.id === a);
        const taskB = tasksToOrganize.find(t => t.id === b);
        // Example sort: by priority (HIGH > MEDIUM > LOW), then by creation date
        if (taskA && taskB) {
          const priorityOrder = { [TaskPriority.HIGH]: 3, [TaskPriority.MEDIUM]: 2, [TaskPriority.LOW]: 1 };
          if (priorityOrder[taskA.priority] !== priorityOrder[taskB.priority]) {
            return priorityOrder[taskB.priority] - priorityOrder[taskA.priority];
          }
          return new Date(taskA.createdAt).getTime() - new Date(taskB.createdAt).getTime();
        }
        return 0;
      });
    }

    setColumns(newColumns);
  };

  const handleAddTask = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleSaveTask = async (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'userId'>, taskId?: string) => {
    try {
      if (taskId) {
        const updatedTask = await updateTask(taskId, taskData);
        setTasks(prevTasks => prevTasks.map(task => (task.id === taskId ? updatedTask : task)));
        toast.success(t('messages.taskUpdated'));
      } else {
        const newTask = await createTask(taskData);
        setTasks(prevTasks => [...prevTasks, newTask]);
        toast.success(t('messages.taskCreated'));
      }
      setIsModalOpen(false);
      fetchTasks(); // Re-fetch and re-organize to ensure correct order/status
    } catch (error: any) {
      toast.error(error.response?.data?.message || t('errors.saveTask'));
    }
  };

  const handleDeleteTask = async (id: string) => {
    if (window.confirm(t('confirmations.deleteTask')))
      try {
        await deleteTask(id);
        setTasks(prevTasks => prevTasks.filter(task => task.id !== id));
        toast.success(t('messages.taskDeleted'));
        fetchTasks(); // Re-fetch and re-organize
      } catch (error: any) {
        toast.error(error.response?.data?.message || t('errors.deleteTask'));
      }
  };

  const onDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;

    if (destination.droppableId === source.droppableId && destination.index === source.index) {
      return;
    }

    const startColumn = columns[source.droppableId as TaskStatus];
    const endColumn = columns[destination.droppableId as TaskStatus];

    // If dragging within the same column
    if (startColumn === endColumn) {
      const newTaskIds = Array.from(startColumn.taskIds);
      newTaskIds.splice(source.index, 1);
      newTaskIds.splice(destination.index, 0, draggableId);

      const newColumn = {
        ...startColumn,
        taskIds: newTaskIds,
      };
      setColumns(prev => ({ ...prev, [newColumn.id]: newColumn }));
    } else {
      // If dragging to a different column
      const startTaskIds = Array.from(startColumn.taskIds);
      startTaskIds.splice(source.index, 1);
      const newStartColumn = {
        ...startColumn,
        taskIds: startTaskIds,
      };

      const endTaskIds = Array.from(endColumn.taskIds);
      endTaskIds.splice(destination.index, 0, draggableId);
      const newEndColumn = {
        ...endColumn,
        taskIds: endTaskIds,
      };

      setColumns(prev => ({
        ...prev,
        [newStartColumn.id]: newStartColumn,
        [newEndColumn.id]: newEndColumn,
      }));

      // Update task status in the backend
      try {
        await updateTask(draggableId, { status: endColumn.id });
        setTasks(prevTasks =>
          prevTasks.map(task =>
            task.id === draggableId ? { ...task, status: endColumn.id } : task
          )
        );
        toast.success(t('messages.taskStatusUpdated'));
      } catch (error: any) {
        toast.error(error.response?.data?.message || t('errors.updateTaskStatus'));
        // Revert UI if update fails
        fetchTasks();
      }
    }
  };

  if (loading) {
    return <div className="text-center text-gray-700">{t('loading')}</div>;
  }

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-gray-800">{t('taskBoard.title')}</h2>
        <button
          onClick={handleAddTask}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg shadow-md transition duration-200"
        >
          {t('taskBoard.addNewTask')}
        </button>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Object.values(columns).map(column => (
            <Droppable droppableId={column.id} key={column.id}>
              {(provided) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className="bg-gray-100 rounded-lg shadow-inner p-4 min-h-[300px] flex flex-col"
                >
                  <h3 className="text-xl font-semibold mb-4 text-gray-700 border-b pb-2">{column.title} ({column.taskIds.length})</h3>
                  <div className="flex-grow space-y-4">
                    {column.taskIds.length === 0 && (
                      <p className="text-gray-500 text-center py-4">{t('taskBoard.noTasksHere')}</p>
                    )}
                    {column.taskIds.map((taskId, index) => {
                      const task = tasks.find(t => t.id === taskId);
                      if (!task) return null;
                      return (
                        <Draggable key={task.id} draggableId={task.id} index={index}>
                          {(provided) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                            >
                              <TaskCard
                                task={task}
                                onEdit={handleEditTask}
                                onDelete={handleDeleteTask}
                              />
                            </div>
                          )}
                        </Draggable>
                      );
                    })}
                    {provided.placeholder}
                  </div>
                </div>
              )}
            </Droppable>
          ))}
        </div>
      </DragDropContext>

      {isModalOpen && (
        <TaskForm
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveTask}
          initialData={editingTask}
        />
      )}
    </div>
  );
};

export default TaskBoard;
