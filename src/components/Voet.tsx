import { SITE } from '../data/site';

export function Voet() {
  return (
    <footer className="voet">
      <div className="binnen voet-binnen">
        <p className="voet-naam">Hobbybrouwerij Wythem</p>
        <ul className="voet-links" aria-label="Volg ons">
          <li><a href={SITE.youtube}>YouTube</a></li>
          <li><a href={SITE.instagram}>Instagram</a></li>
          <li><a href={SITE.facebook}>Facebook</a></li>
        </ul>
        <p className="voet-klein">© 2026 Hobbybrouwerij Wythem</p>
      </div>
    </footer>
  );
}
