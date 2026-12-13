const loaderScript = document.currentScript;

async function loadFragment(targetId, path) {
  const response = await fetch(new URL(path, loaderScript.src));
  if (!response.ok) {
    throw new Error(`Failed to load ${path}: ${response.status}`);
  }
  document.getElementById(targetId).innerHTML = await response.text();
}

Promise.all([
  loadFragment('navbar', '../../components/navbar/navbar.html'),
  loadFragment('footer', '../../components/footer/footer.html'),
  loadFragment('page-content', '../../pages/home.html'),
])
  .then(() => {
    const app = document.createElement('script');
    app.src = new URL('./app.js', loaderScript.src);
    document.body.append(app);
  })
  .catch((error) => {
    console.error('Failed to load page components.', error);
    const message = document.createElement('p');
    message.setAttribute('role', 'alert');
    message.textContent = 'The page could not be loaded. Please refresh.';
    document.body.prepend(message);
  });
