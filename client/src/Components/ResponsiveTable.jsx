import { BiEditAlt, BiTrash } from 'react-icons/bi';

// Admin list: a table on wide screens, stacked blocks on narrow ones.
// columns: [{ key, label, render?(item), className? }]
// getLabel(item): the item's name, for the action buttons' accessible labels.
const ResponsiveTable = ({ data, columns, onEdit, onDelete, getLabel = (item) => item.title, caption }) => {
  const actions = (item, wide) => (
    <div className={`flex gap-2 ${wide ? 'justify-end' : ''}`}>
      <button
        type="button"
        onClick={() => onEdit(item._id)}
        className="sb-block sb-block-sm sb-press sb-btn sb-btn-sm"
        aria-label={`Edit ${getLabel(item)}`}
      >
        <BiEditAlt aria-hidden="true" size={16} /> {!wide && 'Edit'}
      </button>
      <button
        type="button"
        onClick={() => onDelete(item._id)}
        className="sb-block sb-block-sm sb-press sb-btn sb-btn-sm"
        aria-label={`Delete ${getLabel(item)}`}
      >
        <BiTrash aria-hidden="true" size={16} /> {!wide && 'Delete'}
      </button>
    </div>
  );

  const cell = (item, col) => (col.render ? col.render(item) : item[col.key]);

  return (
    <>
      <div className="hidden md:block sb-block overflow-x-auto">
        <table className="w-full text-left">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead>
            <tr className="border-b-2" style={{ borderColor: 'var(--sb-outline)' }}>
              {columns.map((col) => (
                <th key={col.key} scope="col" className="px-4 py-3 font-display font-extrabold text-xs uppercase tracking-wide" style={{ fontStretch: '125%' }}>
                  {col.label}
                </th>
              ))}
              <th scope="col" className="px-4 py-3"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {data.map((item) => (
              <tr key={item._id} className="border-b last:border-b-0 align-top hover:bg-base-200" style={{ borderColor: 'var(--sb-muted)' }}>
                {columns.map((col) => (
                  <td key={col.key} className={`px-4 py-3 ${col.className || ''}`}>{cell(item, col)}</td>
                ))}
                <td className="px-4 py-3">{actions(item, true)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="md:hidden space-y-4">
        {data.map((item) => (
          <li key={item._id} className="sb-block p-4">
            <dl className="space-y-3">
              {columns.map((col) => (
                <div key={col.key}>
                  <dt className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--sb-muted)' }}>{col.label}</dt>
                  <dd className="mt-0.5">{cell(item, col)}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 pt-4 border-t-2" style={{ borderColor: 'var(--sb-outline)' }}>{actions(item, false)}</div>
          </li>
        ))}
      </ul>
    </>
  );
};

export default ResponsiveTable;
