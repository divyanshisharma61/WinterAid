
const button = document.getElementById("connectBtn");
const status = document.getElementById("status");

button.addEventListener("click", async function () {

    status.innerText = "Connecting...";

    try {
        const response = await fetch(
            "http://localhost:4000/api/health"
        );

        const data = await response.json();

        status.innerText = data.message;

        console.log(data);

    } catch (error) {

        status.innerText = "Backend connection failed!";

        console.log("Error:", error);
    }

});
