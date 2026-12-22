export default function PageTitle({ eyebrow, title, description, subtitle, action }) {
  return <div className="page-title-row"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{(description || subtitle) && <p>{description || subtitle}</p>}</div>{action}</div>;
}
