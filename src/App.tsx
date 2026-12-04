import { useState, createContext, useContext, ReactNode } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Plus,
  Database,
  FileText,
  MoreHorizontal,
  Search,
  Settings,
  Trash2,
} from 'lucide-react';

// Types
type ColumnType = 'text' | 'number' | 'select' | 'date' | 'checkbox';

interface Column {
  id: string;
  name: string;
  type: ColumnType;
}

interface Row {
  id: string;
  [columnId: string]: string | number | boolean | undefined;
}

interface DatabasePage {
  id: string;
  title: string;
  description: string;
  icon: string;
  columns: Column[];
  rows: Row[];
}

interface Workspace {
  id: string;
  name: string;
  icon: string;
  pages: DatabasePage[];
}

interface WorkspaceState {
  workspaces: Workspace[];
  activeWorkspaceId: string;
  activePageId: string | null;
}

interface WorkspaceContextType {
  state: WorkspaceState;
  setActiveWorkspace: (id: string) => void;
  setActivePage: (id: string | null) => void;
  addWorkspace: (name: string) => void;
  addPage: (workspaceId: string) => void;
  updatePage: (pageId: string, updates: Partial<DatabasePage>) => void;
  deletePage: (pageId: string) => void;
  addColumn: (pageId: string, name: string, type: ColumnType) => void;
  addRow: (pageId: string) => void;
  updateCell: (pageId: string, rowId: string, columnId: string, value: string | number | boolean) => void;
  deleteRow: (pageId: string, rowId: string) => void;
  deleteColumn: (pageId: string, columnId: string) => void;
}

// Initial dummy data
const initialWorkspaces: Workspace[] = [
  {
    id: 'ws-1',
    name: 'Personal',
    icon: '🏠',
    pages: [
      {
        id: 'page-1',
        title: 'Project Tasks',
        description: 'Track all my personal projects and their progress',
        icon: '📋',
        columns: [
          { id: 'col-1', name: 'Task', type: 'text' },
          { id: 'col-2', name: 'Status', type: 'select' },
          { id: 'col-3', name: 'Priority', type: 'select' },
          { id: 'col-4', name: 'Due Date', type: 'date' },
        ],
        rows: [
          { id: 'row-1', 'col-1': 'Design homepage', 'col-2': 'In Progress', 'col-3': 'High', 'col-4': '2024-02-15' },
          { id: 'row-2', 'col-1': 'Write documentation', 'col-2': 'Todo', 'col-3': 'Medium', 'col-4': '2024-02-20' },
          { id: 'row-3', 'col-1': 'Setup CI/CD', 'col-2': 'Done', 'col-3': 'High', 'col-4': '2024-02-10' },
        ],
      },
      {
        id: 'page-2',
        title: 'Reading List',
        description: 'Books and articles to read',
        icon: '📚',
        columns: [
          { id: 'col-5', name: 'Title', type: 'text' },
          { id: 'col-6', name: 'Author', type: 'text' },
          { id: 'col-7', name: 'Type', type: 'select' },
          { id: 'col-8', name: 'Progress', type: 'number' },
        ],
        rows: [
          { id: 'row-4', 'col-5': 'The Pragmatic Programmer', 'col-6': 'Andrew Hunt', 'col-7': 'Book', 'col-8': 75 },
          { id: 'row-5', 'col-5': 'Clean Code', 'col-6': 'Robert Martin', 'col-7': 'Book', 'col-8': 30 },
        ],
      },
    ],
  },
  {
    id: 'ws-2',
    name: 'Engineering Team',
    icon: '⚙️',
    pages: [
      {
        id: 'page-3',
        title: 'Sprint Backlog',
        description: 'Current sprint tasks and assignments',
        icon: '🚀',
        columns: [
          { id: 'col-9', name: 'Story', type: 'text' },
          { id: 'col-10', name: 'Assignee', type: 'text' },
          { id: 'col-11', name: 'Points', type: 'number' },
          { id: 'col-12', name: 'Sprint', type: 'select' },
        ],
        rows: [
          { id: 'row-6', 'col-9': 'User authentication flow', 'col-10': 'Alex', 'col-11': 8, 'col-12': 'Sprint 23' },
          { id: 'row-7', 'col-9': 'API rate limiting', 'col-10': 'Jordan', 'col-11': 5, 'col-12': 'Sprint 23' },
          { id: 'row-8', 'col-9': 'Database optimization', 'col-10': 'Sam', 'col-11': 13, 'col-12': 'Sprint 24' },
        ],
      },
    ],
  },
  {
    id: 'ws-3',
    name: 'Marketing',
    icon: '📢',
    pages: [
      {
        id: 'page-4',
        title: 'Campaign Tracker',
        description: 'Marketing campaigns and their metrics',
        icon: '📊',
        columns: [
          { id: 'col-13', name: 'Campaign', type: 'text' },
          { id: 'col-14', name: 'Channel', type: 'select' },
          { id: 'col-15', name: 'Budget', type: 'number' },
          { id: 'col-16', name: 'Status', type: 'select' },
        ],
        rows: [
          { id: 'row-9', 'col-13': 'Product Launch Q1', 'col-14': 'Social Media', 'col-15': 5000, 'col-16': 'Active' },
          { id: 'row-10', 'col-13': 'Brand Awareness', 'col-14': 'Email', 'col-15': 2000, 'col-16': 'Planning' },
        ],
      },
    ],
  },
];

// Context
const WorkspaceContext = createContext<WorkspaceContextType | null>(null);

const useWorkspace = () => {
  const context = useContext(WorkspaceContext);
  if (!context) throw new Error('useWorkspace must be used within WorkspaceProvider');
  return context;
};

// Helper to generate unique IDs
const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

// Provider Component
function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<WorkspaceState>({
    workspaces: initialWorkspaces,
    activeWorkspaceId: 'ws-1',
    activePageId: 'page-1',
  });

  const setActiveWorkspace = (id: string) => {
    const workspace = state.workspaces.find((ws) => ws.id === id);
    setState((prev) => ({
      ...prev,
      activeWorkspaceId: id,
      activePageId: workspace?.pages[0]?.id || null,
    }));
  };

  const setActivePage = (id: string | null) => {
    setState((prev) => ({ ...prev, activePageId: id }));
  };

  const addWorkspace = (name: string) => {
    const newWorkspace: Workspace = {
      id: generateId(),
      name,
      icon: '📁',
      pages: [],
    };
    setState((prev) => ({
      ...prev,
      workspaces: [...prev.workspaces, newWorkspace],
      activeWorkspaceId: newWorkspace.id,
      activePageId: null,
    }));
  };

  const addPage = (workspaceId: string) => {
    const newPage: DatabasePage = {
      id: generateId(),
      title: 'Untitled',
      description: '',
      icon: '📄',
      columns: [{ id: generateId(), name: 'Name', type: 'text' }],
      rows: [],
    };
    setState((prev) => ({
      ...prev,
      workspaces: prev.workspaces.map((ws) =>
        ws.id === workspaceId ? { ...ws, pages: [...ws.pages, newPage] } : ws
      ),
      activePageId: newPage.id,
    }));
  };

  const updatePage = (pageId: string, updates: Partial<DatabasePage>) => {
    setState((prev) => ({
      ...prev,
      workspaces: prev.workspaces.map((ws) => ({
        ...ws,
        pages: ws.pages.map((p) => (p.id === pageId ? { ...p, ...updates } : p)),
      })),
    }));
  };

  const deletePage = (pageId: string) => {
    setState((prev) => {
      const updatedWorkspaces = prev.workspaces.map((ws) => ({
        ...ws,
        pages: ws.pages.filter((p) => p.id !== pageId),
      }));
      const currentWs = updatedWorkspaces.find((ws) => ws.id === prev.activeWorkspaceId);
      return {
        ...prev,
        workspaces: updatedWorkspaces,
        activePageId: currentWs?.pages[0]?.id || null,
      };
    });
  };

  const addColumn = (pageId: string, name: string, type: ColumnType) => {
    const colId = generateId();
    setState((prev) => ({
      ...prev,
      workspaces: prev.workspaces.map((ws) => ({
        ...ws,
        pages: ws.pages.map((p) =>
          p.id === pageId ? { ...p, columns: [...p.columns, { id: colId, name, type }] } : p
        ),
      })),
    }));
  };

  const addRow = (pageId: string) => {
    const rowId = generateId();
    setState((prev) => ({
      ...prev,
      workspaces: prev.workspaces.map((ws) => ({
        ...ws,
        pages: ws.pages.map((p) =>
          p.id === pageId ? { ...p, rows: [...p.rows, { id: rowId }] } : p
        ),
      })),
    }));
  };

  const updateCell = (pageId: string, rowId: string, columnId: string, value: string | number | boolean) => {
    setState((prev) => ({
      ...prev,
      workspaces: prev.workspaces.map((ws) => ({
        ...ws,
        pages: ws.pages.map((p) =>
          p.id === pageId
            ? {
                ...p,
                rows: p.rows.map((r) => (r.id === rowId ? { ...r, [columnId]: value } : r)),
              }
            : p
        ),
      })),
    }));
  };

  const deleteRow = (pageId: string, rowId: string) => {
    setState((prev) => ({
      ...prev,
      workspaces: prev.workspaces.map((ws) => ({
        ...ws,
        pages: ws.pages.map((p) =>
          p.id === pageId ? { ...p, rows: p.rows.filter((r) => r.id !== rowId) } : p
        ),
      })),
    }));
  };

  const deleteColumn = (pageId: string, columnId: string) => {
    setState((prev) => ({
      ...prev,
      workspaces: prev.workspaces.map((ws) => ({
        ...ws,
        pages: ws.pages.map((p) => {
          if (p.id !== pageId) return p;
          const { [columnId]: _, ...restRows } = p.rows.reduce(
            (acc, row) => {
              const { [columnId]: __, ...rest } = row;
              acc[columnId] = _;
              acc.restRows = acc.restRows || [];
              return acc;
            },
            {} as Record<string, unknown>
          );
          return {
            ...p,
            columns: p.columns.filter((c) => c.id !== columnId),
            rows: p.rows.map((row) => {
              const { [columnId]: __, ...rest } = row;
              return rest as Row;
            }),
          };
        }),
      })),
    }));
  };

  return (
    <WorkspaceContext.Provider
      value={{
        state,
        setActiveWorkspace,
        setActivePage,
        addWorkspace,
        addPage,
        updatePage,
        deletePage,
        addColumn,
        addRow,
        updateCell,
        deleteRow,
        deleteColumn,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

// Sidebar Component
function Sidebar() {
  const { state, setActiveWorkspace, setActivePage, addWorkspace, addPage, deletePage } = useWorkspace();
  const [collapsed, setCollapsed] = useState(false);
  const [workspaceDropdownOpen, setWorkspaceDropdownOpen] = useState(false);
  const [showNewWorkspaceInput, setShowNewWorkspaceInput] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState('');
  const [hoveredPage, setHoveredPage] = useState<string | null>(null);

  const activeWorkspace = state.workspaces.find((ws) => ws.id === state.activeWorkspaceId);

  const handleCreateWorkspace = () => {
    if (newWorkspaceName.trim()) {
      addWorkspace(newWorkspaceName.trim());
      setNewWorkspaceName('');
      setShowNewWorkspaceInput(false);
    }
  };

  if (collapsed) {
    return (
      <div className="w-14 bg-stone-50 border-r border-stone-200 h-screen flex flex-col items-center py-4 transition-all duration-300">
        <button
          onClick={() => setCollapsed(false)}
          className="p-2 hover:bg-stone-200 rounded-lg transition-colors"
        >
          <ChevronRight className="w-5 h-5 text-stone-600" />
        </button>
        <div className="mt-4 space-y-2">
          {state.workspaces.map((ws) => (
            <button
              key={ws.id}
              onClick={() => setActiveWorkspace(ws.id)}
              className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg transition-all ${
                ws.id === state.activeWorkspaceId
                  ? 'bg-stone-900 text-white shadow-md'
                  : 'bg-stone-100 hover:bg-stone-200 text-stone-600'
              }`}
            >
              {ws.icon}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-64 bg-stone-50 border-r border-stone-200 h-screen flex flex-col transition-all duration-300">
      {/* Workspace Switcher */}
      <div className="p-3 border-b border-stone-200">
        <div className="relative">
          <button
            onClick={() => setWorkspaceDropdownOpen(!workspaceDropdownOpen)}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-stone-200 transition-colors"
          >
            <span className="text-xl">{activeWorkspace?.icon}</span>
            <span className="flex-1 text-left font-medium text-stone-800 truncate">
              {activeWorkspace?.name}
            </span>
            {workspaceDropdownOpen ? (
              <ChevronUp className="w-4 h-4 text-stone-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-stone-500" />
            )}
          </button>

          {workspaceDropdownOpen && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-lg border border-stone-200 z-50 overflow-hidden">
              {state.workspaces.map((ws) => (
                <button
                  key={ws.id}
                  onClick={() => {
                    setActiveWorkspace(ws.id);
                    setWorkspaceDropdownOpen(false);
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-2 hover:bg-stone-100 transition-colors ${
                    ws.id === state.activeWorkspaceId ? 'bg-stone-100' : ''
                  }`}
                >
                  <span className="text-lg">{ws.icon}</span>
                  <span className="text-stone-800">{ws.name}</span>
                </button>
              ))}
              <div className="border-t border-stone-200">
                {showNewWorkspaceInput ? (
                  <div className="p-2">
                    <input
                      type="text"
                      value={newWorkspaceName}
                      onChange={(e) => setNewWorkspaceName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleCreateWorkspace();
                        if (e.key === 'Escape') setShowNewWorkspaceInput(false);
                      }}
                      placeholder="Workspace name..."
                      autoFocus
                      className="w-full px-2 py-1 text-sm border border-stone-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                ) : (
                  <button
                    onClick={() => setShowNewWorkspaceInput(true)}
                    className="w-full flex items-center gap-2 px-3 py-2 text-blue-600 hover:bg-stone-100 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span className="text-sm font-medium">Create Workspace</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Collapse Button */}
      <button
        onClick={() => setCollapsed(true)}
        className="absolute top-3 right-3 p-1 hover:bg-stone-200 rounded transition-colors"
      >
        <ChevronLeft className="w-4 h-4 text-stone-500" />
      </button>

      {/* Search */}
      <div className="p-3">
        <div className="flex items-center gap-2 px-3 py-2 bg-stone-100 rounded-lg text-stone-400">
          <Search className="w-4 h-4" />
          <span className="text-sm">Search</span>
        </div>
      </div>

      {/* Pages List */}
      <div className="flex-1 overflow-y-auto px-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Pages</span>
        </div>
        <div className="space-y-0.5">
          {activeWorkspace?.pages.map((page) => (
            <div
              key={page.id}
              onMouseEnter={() => setHoveredPage(page.id)}
              onMouseLeave={() => setHoveredPage(null)}
              onClick={() => setActivePage(page.id)}
              className={`group flex items-center gap-2 px-2 py-1.5 rounded-lg cursor-pointer transition-all ${
                page.id === state.activePageId
                  ? 'bg-stone-200 text-stone-900'
                  : 'hover:bg-stone-100 text-stone-700'
              }`}
            >
              <span className="text-base">{page.icon}</span>
              <span className="flex-1 text-sm truncate">{page.title || 'Untitled'}</span>
              {hoveredPage === page.id && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deletePage(page.id);
                  }}
                  className="p-1 hover:bg-stone-300 rounded transition-colors"
                >
                  <Trash2 className="w-3 h-3 text-stone-500" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Add Page Button */}
      <div className="p-3 border-t border-stone-200">
        <button
          onClick={() => addPage(state.activeWorkspaceId)}
          className="w-full flex items-center gap-2 px-3 py-2 text-stone-600 hover:bg-stone-200 rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span className="text-sm">Add a page</span>
        </button>
      </div>
    </div>
  );
}

// Database Table Component
function DatabaseTable({ page }: { page: DatabasePage }) {
  const { addColumn, addRow, updateCell, deleteRow, deleteColumn } = useWorkspace();
  const [showColumnPicker, setShowColumnPicker] = useState(false);
  const [newColumnName, setNewColumnName] = useState('');
  const [newColumnType, setNewColumnType] = useState<ColumnType>('text');

  const handleAddColumn = () => {
    if (newColumnName.trim()) {
      addColumn(page.id, newColumnName.trim(), newColumnType);
      setNewColumnName('');
      setShowColumnPicker(false);
    }
  };

  return (
    <div className="mt-8">
      <div className="flex items-center gap-2 mb-4">
        <Database className="w-5 h-5 text-stone-500" />
        <span className="text-sm font-medium text-stone-600">Database</span>
      </div>

      <div className="overflow-x-auto rounded-lg border border-stone-200">
        <table className="w-full">
          <thead>
            <tr className="bg-stone-50 border-b border-stone-200">
              {page.columns.map((col) => (
                <th
                  key={col.id}
                  className="px-4 py-3 text-left text-xs font-semibold text-stone-600 uppercase tracking-wider"
                >
                  <div className="flex items-center justify-between group">
                    <span>{col.name}</span>
                    <button
                      onClick={() => deleteColumn(page.id, col.id)}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-stone-200 rounded transition-all"
                    >
                      <Trash2 className="w-3 h-3 text-stone-400" />
                    </button>
                  </div>
                </th>
              ))}
              <th className="px-2 py-3 w-10">
                <button
                  onClick={() => setShowColumnPicker(!showColumnPicker)}
                  className="p-1 hover:bg-stone-200 rounded transition-colors"
                >
                  <Plus className="w-4 h-4 text-stone-500" />
                </button>
                {showColumnPicker && (
                  <div className="absolute right-0 mt-1 p-3 bg-white rounded-lg shadow-lg border border-stone-200 z-10 w-64">
                    <input
                      type="text"
                      value={newColumnName}
                      onChange={(e) => setNewColumnName(e.target.value)}
                      placeholder="Column name..."
                      className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 mb-2"
                    />
                    <select
                      value={newColumnType}
                      onChange={(e) => setNewColumnType(e.target.value as ColumnType)}
                      className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 mb-2"
                    >
                      <option value="text">Text</option>
                      <option value="number">Number</option>
                      <option value="select">Select</option>
                      <option value="date">Date</option>
                      <option value="checkbox">Checkbox</option>
                    </select>
                    <button
                      onClick={handleAddColumn}
                      className="w-full px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                    >
                      Add Column
                    </button>
                  </div>
                )}
              </th>
              <th className="w-10"></th>
            </tr>
          </thead>
          <tbody>
            {page.rows.map((row, rowIndex) => (
              <tr
                key={row.id}
                className={`border-b border-stone-100 hover:bg-stone-50 transition-colors ${
                  rowIndex % 2 === 0 ? 'bg-white' : 'bg-stone-25'
                }`}
              >
                {page.columns.map((col) => (
                  <td key={col.id} className="px-4 py-3">
                    {col.type === 'checkbox' ? (
                      <input
                        type="checkbox"
                        checked={row[col.id] as boolean}
                        onChange={(e) => updateCell(page.id, row.id, col.id, e.target.checked)}
                        className="w-4 h-4 rounded border-stone-300 text-blue-600 focus:ring-blue-500"
                      />
                    ) : col.type === 'date' ? (
                      <input
                        type="date"
                        value={(row[col.id] as string) || ''}
                        onChange={(e) => updateCell(page.id, row.id, col.id, e.target.value)}
                        className="w-full px-2 py-1 text-sm border-none bg-transparent focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded"
                      />
                    ) : col.type === 'number' ? (
                      <input
                        type="number"
                        value={(row[col.id] as number) || ''}
                        onChange={(e) => updateCell(page.id, row.id, col.id, parseFloat(e.target.value) || 0)}
                        className="w-full px-2 py-1 text-sm border-none bg-transparent focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded"
                      />
                    ) : (
                      <input
                        type="text"
                        value={(row[col.id] as string) || ''}
                        onChange={(e) => updateCell(page.id, row.id, col.id, e.target.value)}
                        className="w-full px-2 py-1 text-sm border-none bg-transparent focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded"
                      />
                    )}
                  </td>
                ))}
                <td></td>
                <td>
                  <button
                    onClick={() => deleteRow(page.id, row.id)}
                    className="p-1 hover:bg-red-100 rounded transition-colors group"
                  >
                    <Trash2 className="w-3 h-3 text-stone-400 group-hover:text-red-500" />
                  </button>
                </td>
              </tr>
            ))}
            <tr className="hover:bg-stone-50 transition-colors">
              <td colSpan={page.columns.length + 2} className="px-4 py-2">
                <button
                  onClick={() => addRow(page.id)}
                  className="flex items-center gap-1 text-sm text-stone-500 hover:text-stone-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>New row</span>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Main Viewport Component
function MainViewport() {
  const { state, updatePage } = useWorkspace();
  const [editingTitle, setEditingTitle] = useState(false);
  const [editingDescription, setEditingDescription] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const activeWorkspace = state.workspaces.find((ws) => ws.id === state.activeWorkspaceId);
  const activePage = activeWorkspace?.pages.find((p) => p.id === state.activePageId);

  const emojis = ['📄', '📋', '📊', '📈', '📉', '🗂️', '📁', '🗃️', '📚', '📝', '📌', '📎', '🎯', '💡', '🔖', '📑', '🎨', '🛠️', '⚙️', '🚀'];

  if (!activePage) {
    return (
      <div className="flex-1 flex items-center justify-center bg-white">
        <div className="text-center">
          <FileText className="w-16 h-16 text-stone-300 mx-auto mb-4" />
          <h2 className="text-xl font-medium text-stone-400">No page selected</h2>
          <p className="text-stone-400 mt-2">Select a page from the sidebar or create a new one</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-white overflow-y-auto">
      <div className="max-w-4xl mx-auto px-12 py-16">
        {/* Page Icon */}
        <div className="relative inline-block mb-4">
          <button
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            className="text-6xl hover:bg-stone-100 rounded-lg p-2 transition-colors"
          >
            {activePage.icon}
          </button>
          {showEmojiPicker && (
            <div className="absolute top-full left-0 mt-2 p-3 bg-white rounded-lg shadow-lg border border-stone-200 z-10 grid grid-cols-5 gap-1">
              {emojis.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => {
                    updatePage(activePage.id, { icon: emoji });
                    setShowEmojiPicker(false);
                  }}
                  className="text-2xl p-2 hover:bg-stone-100 rounded transition-colors"
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Title */}
        <div className="mb-4">
          {editingTitle ? (
            <input
              type="text"
              value={activePage.title}
              onChange={(e) => updatePage(activePage.id, { title: e.target.value })}
              onBlur={() => setEditingTitle(false)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') setEditingTitle(false);
              }}
              autoFocus
              placeholder="Untitled"
              className="text-4xl font-bold text-stone-900 w-full bg-transparent border-none focus:outline-none placeholder-stone-300"
            />
          ) : (
            <h1
              onClick={() => setEditingTitle(true)}
              className="text-4xl font-bold text-stone-900 cursor-text hover:bg-stone-50 rounded px-1 -mx-1 py-0.5"
            >
              {activePage.title || 'Untitled'}
            </h1>
          )}
        </div>

        {/* Description */}
        <div className="mb-8">
          {editingDescription ? (
            <textarea
              value={activePage.description}
              onChange={(e) => updatePage(activePage.id, { description: e.target.value })}
              onBlur={() => setEditingDescription(false)}
              placeholder="Add a description..."
              rows={2}
              autoFocus
              className="text-lg text-stone-600 w-full bg-transparent border-none focus:outline-none placeholder-stone-400 resize-none"
            />
          ) : (
            <p
              onClick={() => setEditingDescription(true)}
              className={`text-lg cursor-text hover:bg-stone-50 rounded px-1 -mx-1 py-0.5 ${
                activePage.description ? 'text-stone-600' : 'text-stone-400 italic'
              }`}
            >
              {activePage.description || 'Add a description...'}
            </p>
          )}
        </div>

        {/* Database Table */}
        <DatabaseTable page={activePage} />
      </div>
    </div>
  );
}

// Main App Component
function App() {
  return (
    <WorkspaceProvider>
      <div className="flex h-screen overflow-hidden bg-white">
        <Sidebar />
        <MainViewport />
      </div>
    </WorkspaceProvider>
  );
}

export default App;
