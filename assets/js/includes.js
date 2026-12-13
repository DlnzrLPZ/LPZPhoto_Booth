const loaderScript = document.currentScript;

function signalAppReady() {
  document.documentElement.dataset.appReady = 'true';
  window.dispatchEvent(new Event('booth:ready'));
}

async function loadFragment(path) {
  const response = await fetch(new URL(path, loaderScript.src));
  if (!response.ok) {
    throw new Error(`Failed to load ${path}: ${response.status}`);
  }
  return response.text();
}

const loadingTimer = setTimeout(() => {
  document.getElementById('loading-skeleton').hidden = false;
  document.getElementById('loading-status').textContent = 'Loading the photo booth.';
}, 220);

const welcomeLoaded = loadFragment('../../pages/welcome.html').then((welcome) => {
  document.getElementById('welcome').innerHTML = welcome;
  const script = document.createElement('script');
  script.src = new URL('./welcome.js', loaderScript.src);
  document.body.append(script);
});

Promise.all([
  welcomeLoaded,
  loadFragment('../../components/navbar/navbar.html'),
  loadFragment('../../pages/home.html'),
  loadFragment('../../components/footer/footer.html'),
])
  .then(([, navbar, home, footer]) => {
    clearTimeout(loadingTimer);
    document.getElementById('loading-skeleton').hidden = true;
    document.getElementById('loading-status').textContent = '';
    document.getElementById('navbar').innerHTML = navbar;
    document.getElementById('page-content').innerHTML = home;
    document.getElementById('footer').innerHTML = footer;
    const app = document.createElement('script');
    app.type = 'module';
    app.src = new URL('./app.js', loaderScript.src);
    app.addEventListener('error', signalAppReady, { once: true });
    document.body.append(app);
  })
  .catch((error) => {
    clearTimeout(loadingTimer);
    document.getElementById('loading-skeleton').hidden = true;
    document.getElementById('loading-status').textContent = '';
    const welcome = document.getElementById('welcome');
    if (!welcome.firstElementChild) welcome.remove();
    signalAppReady();
    console.error('Failed to load page components.', error);
    const message = document.createElement('p');
    message.setAttribute('role', 'alert');
    message.textContent = 'The page could not be loaded. Please refresh.';
    document.body.prepend(message);
  });
