const API_KEY = '04f7455667524ebcad761348252810';
const searchMode = document.getElementById('search-mode');
const coordinateInput = document.querySelectorAll('.coordinate-input');
const cityInput = document.querySelector('.city-name-input');
const weatherList = document.getElementById('weather-list');
const loadingBar = document.getElementById('loading-bar');
const submitBtn = document.getElementById('submit-btn');
const latitudeInput = document.getElementById('latitude-input');
const longitudeInput = document.getElementById('longitude-input');
const cityNameInput = document.getElementById('city-name-input');
const emptyPrompt = document.getElementById('empty-prompt');
const toast = document.querySelector('.blank-toast');
const weatherDataList = [];

getWeatherData().forEach(e => {
    const weatherItem = getWeatherItemElement(e);
    weatherItem.classList.add('show');
    weatherList.appendChild(weatherItem);
    weatherDataList.push(e);
});

checkList(weatherDataList.length);
submitBtn.addEventListener('click', addToWeatherList);
searchMode.addEventListener('change', e => setInputField(e.target.value));

function setInputField(value) {
    if(value === 'coordinates') {
        coordinateInput.forEach(input => {
            input.style.display = 'block';
        });
        cityInput.style.display = 'none';
    }
    else if(value === 'city-name') {
        coordinateInput.forEach(input => {
            input.style.display = 'none';
        });
        cityInput.style.display = 'block';
    }
}

async function addToWeatherList() {
    const latitude = latitudeInput.value;
    const longitude = longitudeInput.value;
    const cityName = cityNameInput.value;
    let apiUrl;

    if(searchMode.value === 'coordinates') {
        if(!latitude || !longitude) {
            showToast('Latitude or Longitude is Empty');
            return;
        }
        apiUrl = `https://api.weatherapi.com/v1/current.json?key=${API_KEY}&q=${latitude},${longitude}&aqi=no`;
    }
    else if(searchMode.value === 'city-name') {
        if(!cityName) {
            showToast('City Name is Empty');
            return;
        }
        apiUrl = `https://api.weatherapi.com/v1/current.json?key=${API_KEY}&q=${cityName.trim()}&aqi=no`;
    }
    else {
        return;
    }

    loadingBar.style.display = 'grid';
    const response = await fetch(apiUrl);

    if(response.ok) {
        const weatherData = await response.json();
        console.log(weatherData);
        const weatherItem = getWeatherItemElement(weatherData);
        weatherList.appendChild(weatherItem);
        weatherDataList.push(weatherData);
        saveWeatherData();
        checkList(weatherDataList.length);
        setTimeout(() => {
            weatherItem.classList.add('show');
        }, 10);
    }
    else {
        showToast('There was a problem getting the data');
    }

    loadingBar.style.display = 'none';
}

function getWeatherItemElement(weatherData) {
    const weatherItem = document.createElement('li');
    weatherItem.classList.add('animation');

    const weatherContainer = document.createElement('div');
    weatherContainer.classList.add('weather-container');

    const conditionImage = document.createElement('img');
    conditionImage.src = 'https:' + weatherData.current.condition.icon;
    conditionImage.alt = 'Weather Icon';
    conditionImage.width = 50;
    conditionImage.height = 50;
    conditionImage.id = 'condition-icon';

    const cityName = document.createElement('h3');
    cityName.innerText = weatherData.location.name;

    const details = document.createElement('div');
    details.id = 'details';

    const country = document.createElement('p');
    country.innerHTML = `<strong>Country:</strong> ${weatherData.location.country}`
    details.appendChild(country);

    const region = document.createElement('p');
    region.innerHTML = `<strong>Region:</strong> ${weatherData.location.region}`
    details.appendChild(region);

    const condition = document.createElement('p');
    condition.innerHTML = `<strong>Condition:</strong> ${weatherData.current.condition.text}`
    details.appendChild(condition);

    const temperature = document.createElement('p');
    temperature.innerHTML = `<strong>Temperature:</strong> ${weatherData.current.temp_c}&deg;C`
    details.appendChild(temperature);

    const humidity = document.createElement('p');
    humidity.innerHTML = `<strong>Humidity:</strong> ${weatherData.current.humidity}%`
    details.appendChild(humidity);

    const windSpeed = document.createElement('p');
    windSpeed.innerHTML = `<strong>Wind Speed:</strong> ${weatherData.current.wind_kph}km/h`
    details.appendChild(windSpeed);

    const button = document.createElement('button');
    button.id = 'delete-button';

    const deleteIcon = document.createElement('img');
    deleteIcon.src = 'img/delete.png';
    deleteIcon.alt = 'Delete Button';
    deleteIcon.width = 24;
    deleteIcon.height = 24;
    button.appendChild(deleteIcon);

    weatherContainer.appendChild(conditionImage);
    weatherContainer.appendChild(cityName);
    weatherContainer.appendChild(details);
    weatherContainer.appendChild(button);

    weatherItem.appendChild(weatherContainer);

    button.addEventListener('click', () => {
        weatherItem.classList.remove('show');

        setTimeout(() => {
            weatherList.removeChild(weatherItem);
            weatherDataList.splice(weatherDataList.indexOf(weatherData), 1);
            saveWeatherData();
            checkList(weatherDataList.length);
        }, 300);
    });

    return weatherItem;
}

function checkList(listLength) {
    if (listLength) {
        emptyPrompt.style.display = 'none';
    }
    else {
        emptyPrompt.style.display = 'block';
    }
}

function showToast(message) {
    const toastMessage = toast.querySelector('.toast-message');
    toastMessage.innerText = message;
    toast.classList.add('show-toast');

    setTimeout(() => {
        toast.classList.remove('show-toast');
    }, 2000);
}

function saveWeatherData() {
    localStorage.setItem('weather-app', JSON.stringify(weatherDataList));
}

function getWeatherData() {
    return JSON.parse(localStorage.getItem('weather-app') || '[]');
}