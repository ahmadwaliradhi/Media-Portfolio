const URL = "https://v1.appbackend.io/v1/rows/kofAfaVE3bd8";

async function getData(URL) {
  try {
    const response = await fetch(URL);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching data:", error);
    throw error;
  }
}

async function main() {
  const URL = "https://v1.appbackend.io/v1/rows/kofAfaVE3bd8";
  const portfolios = await getData(URL);

  portfolios.data.forEach((portfolio) => {
    const portfolioContainer = document.createElement("div");
    portfolioContainer.classList.add("styleCard");

    const portfolioTitle = document.createElement("h2");
    const portfolioDescription = document.createElement("p");
    const portfolioPhotographer = document.createElement("p");
    const portfolioImage = document.createElement("img");
    portfolioTitle.textContent = portfolio.title;
    portfolioDescription.textContent = portfolio.description;

    const photographerName = document.createElement("b");
    photographerName.textContent = portfolio.photographer;
    portfolioPhotographer.append(
      "This Wonderful Photograph was taken by ",
      photographerName
    );

    portfolioImage.src = portfolio.image;
    portfolioContainer.append(
      portfolioTitle,
      portfolioDescription,
      portfolioPhotographer,
      portfolioImage
    );
    document.body.append(portfolioContainer);
  });
}

main();

const titleInput = document.getElementById("title");
const descriptionInput = document.getElementById("description");
const photographerInput = document.getElementById("photographer");
const imageInput = document.getElementById("image");
const submitButton = document.getElementById("submit");

submitButton.addEventListener("click", async () => {
  const titleValue = titleInput.value;
  const descriptionValue = descriptionInput.value;
  const photographerValue = photographerInput.value;
  const imageFile = imageInput.files[0];

  if (!titleValue || !descriptionValue || !photographerValue || !imageFile) {
    alert("Please fill all fields");
    return;
  }

  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const payload = [
        {
          title: titleValue,
          description: descriptionValue,
          photographer: photographerValue,
          image: reader.result
        }
      ];

      console.log("Sending data:", payload);

      const response = await fetch(URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();
      console.log("API Response:", result);

      if (result.error) {
        console.error("API Error:", result);
        alert(`Error: ${result.info || "Failed to submit data"}`);
        return;
      }

      alert("Data submitted successfully!");
      window.location.reload();
    } catch (error) {
      console.error("Error submitting data:", error);
      alert("Failed to submit data");
    }
  };

  reader.readAsDataURL(imageFile);
});

// import './style.css'
// import javascriptLogo from './javascript.svg'
// import viteLogo from '/vite.svg'
// import { setupCounter } from './counter.js'

// document.querySelector('#app').innerHTML = `
//   <div>
//     <a href="https://vite.dev" target="_blank">
//       <img src="${viteLogo}" class="logo" alt="Vite logo" />
//     </a>
//     <a href="https://developer.mozilla.org/en-US/docs/Web/JavaScript" target="_blank">
//       <img src="${javascriptLogo}" class="logo vanilla" alt="JavaScript logo" />
//     </a>
//     <h1>Hello Vite!</h1>
//     <div class="card">
//       <button id="counter" type="button"></button>
//     </div>
//     <p class="read-the-docs">
//       Click on the Vite logo to learn more
//     </p>
//   </div>
// `

// setupCounter(document.querySelector('#counter'))
