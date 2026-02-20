/**
 * movies.js - Movies page: auth protection, OMDb API fetch, grid, modal
 * Uses vanilla JS only (fetch + async/await)
 */

(function () {
  var API_KEY = '5c895bfc';
  var BASE_URL = 'https://www.omdbapi.com/';

  var searchInput = document.getElementById('searchInput');
  var searchBtn = document.getElementById('searchBtn');
  var moviesGrid = document.getElementById('moviesGrid');
  var loadingEl = document.getElementById('loadingEl');
  var errorEl = document.getElementById('errorEl');
  var modalOverlay = document.getElementById('modalOverlay');
  var modalClose = document.getElementById('modalClose');
  var modalPoster = document.getElementById('modalPoster');
  var modalTitle = document.getElementById('modalTitle');
  var modalMeta = document.getElementById('modalMeta');
  var modalPlot = document.getElementById('modalPlot');
  var logoutBtn = document.getElementById('logoutBtn');
  var navbar = document.getElementById('navbar');

  // ----- Auth protection: redirect if not logged in -----
  if (!Auth.requireAuth()) {
    return;
  }

  // ----- Logout -----
  if (logoutBtn) {
    logoutBtn.addEventListener('click', function () {
      Auth.logout();
      window.location.href = 'login.html';
    });
  }

  // ----- Navbar scroll effect (optional) -----
  window.addEventListener('scroll', function () {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  /**
   * Show loading, hide grid and error
   */
  function showLoading() {
    loadingEl.style.display = 'block';
    errorEl.style.display = 'none';
    moviesGrid.innerHTML = '';
  }

  /**
   * Hide loading
   */
  function hideLoading() {
    loadingEl.style.display = 'none';
  }

  /**
   * Show error message to user
   * @param {string} message
   */
  function showError(message) {
    errorEl.textContent = message;
    errorEl.style.display = 'block';
    moviesGrid.innerHTML = '';
  }

  /**
   * Hide error and render movies
   * @param {Array} movies - Array of movie objects from OMDb
   */
  function renderMovies(movies) {
    errorEl.style.display = 'none';
    if (!movies || movies.length === 0) {
      moviesGrid.innerHTML = '<p class="error-message" style="display:block;">No movies found. Try another search.</p>';
      return;
    }

    moviesGrid.innerHTML = movies.map(function (movie) {
      var poster = (movie.Poster && movie.Poster !== 'N/A') ? movie.Poster : '';
      var imgSrc = poster || 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300"%3E%3Crect fill="%23333" width="200" height="300"/%3E%3Ctext fill="%23666" x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-size="14"%3ENo image%3C/text%3E%3C/svg%3E';
      return (
        '<div class="movie-card" data-imdb-id="' + (movie.imdbID || '') + '" role="button" tabindex="0">' +
          '<img class="movie-card-poster" src="' + imgSrc + '" alt="' + escapeHtml(movie.Title || '') + '">' +
          '<div class="movie-card-info">' +
            '<div class="movie-card-title">' + escapeHtml(movie.Title || 'Unknown') + '</div>' +
            '<div class="movie-card-year">' + escapeHtml(movie.Year || '') + '</div>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    // Click on card: fetch details and open modal
    moviesGrid.querySelectorAll('.movie-card').forEach(function (card) {
      var id = card.getAttribute('data-imdb-id');
      if (!id) return;

      function openModal() {
        openMovieModal(id);
      }

      card.addEventListener('click', openModal);
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openModal();
        }
      });
    });
  }

  function escapeHtml(text) {
    var div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  /**
   * Fetch movie list from OMDb by search term
   * @param {string} query - Search term (e.g. "avengers")
   * @returns {Promise<Array>} Array of movie objects
   */
  async function fetchMovies(query) {
    var url = BASE_URL + '?s=' + encodeURIComponent(query) + '&apikey=' + API_KEY;
    var res = await fetch(url);
    var data = await res.json();

    if (data.Response === 'False') {
      throw new Error(data.Error || 'Failed to fetch movies');
    }
    return data.Search || [];
  }

  /**
   * Fetch single movie details by imdbID
   * @param {string} imdbID
   * @returns {Promise<Object>}
   */
  async function fetchMovieDetails(imdbID) {
    var url = BASE_URL + '?i=' + encodeURIComponent(imdbID) + '&apikey=' + API_KEY;
    var res = await fetch(url);
    var data = await res.json();

    if (data.Response === 'False') {
      throw new Error(data.Error || 'Failed to fetch movie details');
    }
    return data;
  }

  /**
   * Open modal with movie details (fetch by imdbID)
   * @param {string} imdbID
   */
  function openMovieModal(imdbID) {
    modalTitle.textContent = 'Loading...';
    modalMeta.textContent = '';
    modalPlot.textContent = '';
    modalPoster.src = '';
    modalOverlay.classList.add('open');
    modalOverlay.setAttribute('aria-hidden', 'false');

    fetchMovieDetails(imdbID)
      .then(function (movie) {
        modalTitle.textContent = movie.Title || 'Unknown';
        modalMeta.textContent = [movie.Genre, movie.Year, movie.Runtime, movie.imdbRating ? 'Rating: ' + movie.imdbRating : ''].filter(Boolean).join(' • ');
        modalPlot.textContent = movie.Plot || 'No plot available';

        if (movie.Poster && movie.Poster !== 'N/A') {
          modalPoster.src = movie.Poster;
          modalPoster.alt = movie.Title || 'Poster';
        } else {
          modalPoster.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300"%3E%3Crect fill="%23333" width="200" height="300"/%3E%3Ctext fill="%23666" x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-size="14"%3ENo image%3C/text%3E%3C/svg%3E';
          modalPoster.alt = '';
        }
      })
      .catch(function () {
        modalTitle.textContent = 'Error';
        modalPlot.textContent = 'Could not load movie details.';
      });
  }

  /**
   * Close modal
   */
  function closeModal() {
    modalOverlay.classList.remove('open');
    modalOverlay.setAttribute('aria-hidden', 'true');
  }

  modalClose.addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', function (e) {
    if (e.target === modalOverlay) closeModal();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modalOverlay.classList.contains('open')) closeModal();
  });

  /**
   * Run search and update UI
   */
  function doSearch() {
    var query = searchInput.value.trim();
    if (!query) {
      showError('Please enter a search term.');
      return;
    }

    showLoading();
    fetchMovies(query)
      .then(function (movies) {
        hideLoading();
        renderMovies(movies);
      })
      .catch(function (err) {
        hideLoading();
        showError(err.message || 'Something went wrong. Please try again.');
      });
  }

  searchBtn.addEventListener('click', doSearch);
  searchInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') doSearch();
  });

  // Initial load: show popular search so page isn’t empty
  showLoading();
  fetchMovies('avengers')
    .then(function (movies) {
      hideLoading();
      renderMovies(movies);
    })
    .catch(function (err) {
      hideLoading();
      showError(err.message || 'Could not load movies. Check your connection.');
    });
})();
