/** Titre d'une page enfant : gros autocollant lisible sur tous les ciels, avec son picto qui danse. */
export default function PageTitle({ icon, children }: { icon: string; children: string }) {
  return (
    <h1 className="page-title"><span className="pt-ico" aria-hidden="true">{icon}</span> <span>{children}</span></h1>
  );
}
