const searchInput = document.querySelector('.busca');
const results = document.querySelector('.resultado');
let cache = {};
let requestController;

//consuta a api para bucar nomes 
const fetchUsers = async (query) => {  
  if (cache[query]) {
    displayUsers(cache[query])
    return
  }
  
  if (requestController) {
    requestController.abort()
  } 

  requestController = new AbortController()
  const { signal } = requestController;

  results.innerHTML = 'Carregando...';
  
  try {
    const res = await fetch(`https://api.github.com/search/users?q=${encodeURIComponent(query)}`, { signal })
    if (res.status === 403) {
      results.innerHTML = 'Limite de buscas atingido. Tente novamente em alguns minutos'
      return
    }
    
    const data = await res.json()
    
    cache[query] = data.items
    displayUsers(cache[query])
   
  } catch (err) {
    if (err.name === 'AbortError') {
      console.log('search canceled');
    } else {
      results.innerHTML = 'Ocorreu um erro na busca'
    }
  } 
}

//apresenta os resultados encontrados na api
const displayUsers = (users) => { 
  let html = "";
  users.forEach(user => {
    html += `<p>${user.login}</p>`
  })
  results.innerHTML = html;
}

//um debounce que pode ser reutilizado
const debounce = (fn, timeout) => {
  let timer;
  return (...args) => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      fn(...args)
    }, timeout)
  }
}

//pega texto digitado no input e normaliza antes de usar em uma busca 
const handleInput = (e) => {
  const query = e.target.value.trim().toLowerCase()
  if (query.length === 0) {
    results.innerHTML = ''
    return
  }
  fetchUsers(query)
}

searchInput.addEventListener('input', debounce(handleInput, 800) )