import { MoreHorizontal, Plus } from 'lucide-react';
import {
  type DatabaseProperty,
  type DatabaseRecord,
  type DatabaseView,
  type PropertyOption,
  COLOR_CLASSES,
  formatPropertyValue,
  getPropertyOptions,
} from '../../lib/database';
import { useDatabase } from './DatabaseContext';

const FALLBACK_GROUPS = [
  { label: 'Not started', color: 'gray' },
  { label: 'In progress', color: 'blue' },
  { label: 'Complete', color: 'green' },
];

export function BoardView({
  view,
  onOpenRecord,
}: {
  view: DatabaseView;
  onOpenRecord: (id: string) => void;
}) {
  const { data, addRecord, setValue } = useDatabase();

  if (!data) return null;

  const primaryProperty = data.properties.find((property) => property.is_primary) || data.properties[0];
  const groupProperty = data.properties.find((property) => property.id === view.group_by_property)
    || data.properties.find((property) => property.type === 'status')
    || data.properties.find((property) => ['select', 'tags'].includes(property.type));
  const visibleProperties = data.properties
    .filter((property) => property.id !== primaryProperty?.id && property.id !== groupProperty?.id)
    .slice(0, 3);
  const options = groupProperty ? getPropertyOptions(groupProperty.id, data.options) : [];
  const orderedRecords = [...data.records].sort((a, b) => a.position - b.position);

  const groups = groupProperty && options.length > 0
    ? options.map((option) => ({ label: option.label, color: option.color, value: option.id }))
    : groupProperty
      ? FALLBACK_GROUPS.map((group) => ({ ...group, value: group.label }))
      : [{ label: 'All items', color: 'gray', value: '__all__' }];

  const getValue = (recordId: string, propertyId: string | undefined): unknown => {
    if (!propertyId) return null;
    return data.values.find((value) => value.record_id === recordId && value.property_id === propertyId)?.value;
  };

  const getGroupValue = (record: DatabaseRecord): string | null => {
    const value = getValue(record.id, groupProperty?.id);
    if (!groupProperty) return '__all__';
    if (value == null || value === '') return null;
    const option = options.find((candidate) => candidate.id === value || candidate.label === value);
    return option?.id || String(value);
  };

  const handleAddToGroup = async (groupValue: string) => {
    const recordId = await addRecord();
    if (recordId && groupProperty && options.length > 0) {
      setValue(recordId, groupProperty.id, groupValue);
    }
  };

  return (
    <div className="min-h-[calc(100vh-9rem)] overflow-x-auto bg-[#f8f9fa] px-4 pb-8 pt-4 dark:bg-stone-950 sm:px-6">
      <div className="mx-auto flex min-w-[720px] max-w-[1400px] items-start gap-3">
        {groups.map((group) => {
          const groupRecords = orderedRecords.filter((record) => getGroupValue(record) === group.value);
          const color = COLOR_CLASSES[group.color] || COLOR_CLASSES.gray;
          return (
            <section key={group.value} className="flex min-w-[220px] flex-1 flex-col rounded-xl bg-[#eef0f2]/80 p-2 dark:bg-stone-900/80">
              <div className="flex items-center gap-2 px-2 py-1.5">
                <span className={`h-2 w-2 rounded-full ${color.dot}`} />
                <h2 className="min-w-0 flex-1 truncate text-xs font-semibold text-stone-700 dark:text-stone-200">
                  {group.label}
                </h2>
                <span className="text-[11px] font-medium text-stone-400 dark:text-stone-500">{groupRecords.length}</span>
                <button className="rounded p-1 text-stone-400 transition-colors hover:bg-white hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200">
                  <MoreHorizontal className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="space-y-2">
                {groupRecords.map((record) => (
                  <BoardCard
                    key={record.id}
                    record={record}
                    primaryProperty={primaryProperty}
                    groupProperty={groupProperty}
                    visibleProperties={visibleProperties}
                    getValue={getValue}
                    options={data.options}
                    onOpen={() => onOpenRecord(record.id)}
                  />
                ))}
              </div>

              <button
                onClick={() => handleAddToGroup(group.value)}
                className="mt-2 flex items-center gap-1.5 rounded-lg px-2 py-2 text-xs text-stone-400 transition-colors hover:bg-white hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200"
              >
                <Plus className="h-3.5 w-3.5" />
                Add task
              </button>
            </section>
          );
        })}

        {groupProperty && options.length === 0 && (
          <button
            onClick={() => addRecord()}
            className="flex min-h-28 min-w-[220px] flex-1 items-center justify-center rounded-xl border border-dashed border-stone-300 text-xs text-stone-400 transition-colors hover:border-stone-400 hover:bg-white hover:text-stone-700 dark:border-stone-700 dark:hover:bg-stone-900 dark:hover:text-stone-200"
          >
            <Plus className="mr-1.5 h-3.5 w-3.5" />
            Add a record
          </button>
        )}
      </div>
    </div>
  );
}

function BoardCard({
  record,
  primaryProperty,
  groupProperty,
  visibleProperties,
  getValue,
  options,
  onOpen,
}: {
  record: DatabaseRecord;
  primaryProperty?: DatabaseProperty;
  groupProperty?: DatabaseProperty;
  visibleProperties: DatabaseProperty[];
  getValue: (recordId: string, propertyId: string | undefined) => unknown;
  options: PropertyOption[];
  onOpen: () => void;
}) {
  const title = getValue(record.id, primaryProperty?.id);
  const groupValue = getValue(record.id, groupProperty?.id);
  const groupOptions = groupProperty ? getPropertyOptions(groupProperty.id, options) : [];
  const selectedGroup = groupOptions.find((option) => option.id === groupValue || option.label === groupValue);

  return (
    <article
      onClick={onOpen}
      className="group cursor-pointer rounded-lg border border-stone-200/90 bg-white px-3 py-2.5 shadow-[0_1px_2px_rgba(28,25,23,0.04)] transition-all hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-[0_5px_14px_rgba(28,25,23,0.08)] dark:border-stone-800 dark:bg-stone-800 dark:hover:border-stone-700"
    >
      <div className="flex items-start gap-2">
        <span className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded-full border-2 border-stone-300 dark:border-stone-600" />
        <h3 className="min-w-0 flex-1 text-[13px] font-medium leading-5 text-stone-800 dark:text-stone-100">
          {title ? String(title) : 'Untitled'}
        </h3>
        <MoreHorizontal className="h-3.5 w-3.5 shrink-0 text-stone-300 opacity-0 transition-opacity group-hover:opacity-100 dark:text-stone-600" />
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-1.5 pl-5">
        {selectedGroup && (
          <span className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${COLOR_CLASSES[selectedGroup.color]?.bg || 'bg-stone-100'} ${COLOR_CLASSES[selectedGroup.color]?.text || 'text-stone-600'}`}>
            {selectedGroup.label}
          </span>
        )}
        {visibleProperties.map((property) => {
          const value = getValue(record.id, property.id);
          if (value == null || value === '' || (Array.isArray(value) && value.length === 0)) return null;
          const propertyOptions = getPropertyOptions(property.id, options);
          if (property.type === 'select' || property.type === 'status') {
            const option = propertyOptions.find((candidate) => candidate.id === value || candidate.label === value);
            if (!option) return null;
            return (
              <span key={property.id} className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${COLOR_CLASSES[option.color]?.bg || 'bg-stone-100'} ${COLOR_CLASSES[option.color]?.text || 'text-stone-600'}`}>
                {option.label}
              </span>
            );
          }
          return (
            <span key={property.id} className="max-w-28 truncate text-[10px] text-stone-400 dark:text-stone-500">
              {formatPropertyValue(property, value, propertyOptions)}
            </span>
          );
        })}
      </div>
    </article>
  );
}
