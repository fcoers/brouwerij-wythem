export function Kopregel() {
  return (
    <header className="kopregel">
      <a href="#inhoud" className="sr-only sr-focus">Naar de inhoud</a>
      <a className="logo" href="/" aria-label="Hobbybrouwerij Wythem, naar de beginpagina">
        <picture>
          <source type="image/webp" srcSet="/media/logo-wythem.webp" />
          <img src="/media/logo-wythem.png" width={363} height={96} alt="" />
        </picture>
      </a>
    </header>
  );
}
