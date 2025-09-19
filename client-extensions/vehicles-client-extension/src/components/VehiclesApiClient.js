import React, { useRef, useState } from 'react';
import Webcam from 'react-webcam';
import ReactMarkdown from 'react-markdown';


const {Liferay, themeDisplay} = window;

function VehiclesApiClient(props) {
	console.log(props);
	const [makerVocabularyId, setMakerVocabularyId] = useState("");
	const [makerId, setMakerId] = useState("");
	const [modelId, setModelId] = useState("");
	const [trafficTickets,setTrafficTickets] = useState([]);
	const [vehicleTaxes,setVehicleTaxes] = useState([]);
	const [smartTips, setSmartTips] = useState("");
	

	//let friendlyPath = Liferay.ThemeDisplay.getLayoutRelativeURL();
	//let friendlyPagePosition = friendlyPath.lastIndexOf('/');
	//let friendlyPage = friendlyPath.substring(friendlyPagePosition);

	let layoutURL = Liferay.ThemeDisplay.getLayoutURL();
	const lastSlash = layoutURL.lastIndexOf('/');
	// Extract the domain+website
	const websiteURL = layoutURL.substring(0, lastSlash + 1);

	console.log("Website URL: "+websiteURL);


	const [message, setMessage] = useState("");
	const webcamRef = useRef(null);
	const [imgSrc, setImgSrc] = useState(null);
	const myHeaders = new Headers();
	const openAIHeaders = new Headers();

	async function registerVehicle (newmaker,newmodel, newplate)  {
		let loggedUserId =  Liferay.ThemeDisplay.getUserId();
		await Liferay.Util.fetch('/o/c/registeredvehicles', {
			method: 'POST',
			headers: [
				['Content-type', 'application/json'],
				['Accept', 'application/json']
			],
			body: JSON.stringify({
				maker: newmaker,
				model: newmodel,
				plate: newplate,
				r_carMechanic_userId: loggedUserId
			  }),
		  })
		}

	async function fetchTrafficTickets (plate) {
			let url = "/o/c/traffictickets";
			let queryFilter = "?";
		if (plate.length !== 0) {
			let selectedPlate = "filter=carRegistrationNumber eq '"+plate+"'";
			queryFilter = queryFilter + selectedPlate;
		}
			Liferay.Util.fetch(url+queryFilter)
			    .then((response) => response.json())
			    .then((data) => setTrafficTickets(data.items));
			}
	
	async function fetchVehicleTaxes (plate) {
				let url = "/o/c/vehicletaxes/";
				let queryFilter = "?";
			if (plate.length !== 0) {
				let selectedPlate = "filter=plate eq '"+plate+"'";
				queryFilter = queryFilter + selectedPlate;
			}
			const response = await Liferay.Util.fetch(url+queryFilter)
				    .then((response) => response.json())
				    .then((data) => setVehicleTaxes(data.items));
			console.log(response);
				}
				
	
	async function getSmartInfo (maker, model)  {
		     openAIHeaders.append("Content-Type", "application/json");
			 openAIHeaders.append("Authorization", "Bearer " + props.openAIAPIKey);
			
			 const response = await fetch("https://api.openai.com/v1/chat/completions", {
				method: "POST",
				headers: openAIHeaders,
				body: JSON.stringify({
				  model: "gpt-4.1-mini",
				  messages: [{ role: "user", content: "Dime consejos para un coche "+maker+" "+model+ " en Madrid relativo a aparcamiento, impuestos y zonas de recarga si es electrico. Si no es electrico dame consejos en función de su tamaño" }]
				})
			  });
			  
			  const data = await response.json();
			  setSmartTips(data.choices[0].message.content);
			  console.log(data);
			}

	async function asyncDetectedModelCategory (maker, model)  {
			let carmakerVocabularyId = await asyncFetchModelVocabulary();
			let carmakerCategoryId = await asyncFetchMakerCategory(maker,carmakerVocabularyId);
			let carmodelCategoryId = await asyncFetchModelCategory(model,carmakerCategoryId);
			return carmodelCategoryId;
	}

	async function asyncFetchModelVocabulary() {
		//Get Vocabulary Id of the Makers vocabulary
		const makerVocabularyResponse = await Liferay.Util.fetch("/o/headless-admin-taxonomy/v1.0/sites/"+props.globalSiteId+"/taxonomy-vocabularies?filter=name eq '"+props.MakerCategoryName+"'");
		const makerVocabularyData = await makerVocabularyResponse.json();
		const makerVocabularyId = await makerVocabularyData.items[0].id;
		await setMakerVocabularyId(makerVocabularyId);
		return makerVocabularyId;
	}

	async function asyncFetchMakerCategory(maker,makerVocabularyId) {
		//Get maker category Id
		const makerCategoryResponse = await Liferay.Util.fetch("/o/headless-admin-taxonomy/v1.0/taxonomy-vocabularies/"+makerVocabularyId+"/taxonomy-categories?filter=name eq '"+maker+"'");
		const makerCategoryData = await makerCategoryResponse.json();
		const makerCategoryId =  makerCategoryData.items[0].id;
		await setMakerId(makerCategoryId);
		return makerCategoryId;
	}

	async function asyncFetchModelCategory(model,makerCategoryId) {
		//Get model category Id
		const modelCategoryResponse = await Liferay.Util.fetch("/o/headless-admin-taxonomy/v1.0/taxonomy-categories/"+makerCategoryId+"/taxonomy-categories?filter=name eq '"+model+"'");
		const modelCategoryData = await modelCategoryResponse.json();
		const modelCategoryId = modelCategoryData.items[0].id;
		await setModelId(modelCategoryId);
		console.log("modelCategoryId: "+modelCategoryId)
		return modelCategoryId;
	}

	const handlePayTicket = (ticketId) => {
		console.log(`Pagar multa con ID: ${ticketId}`);
		alert(`Pagar multa con ID: ${ticketId}`);
		// Aquí iría tu lógica para procesar el pago
	  };
		  
	async function capture() {
			myHeaders.append("apikey", props.apikey);
			const imageSrc = webcamRef.current.getScreenshot();
			setImgSrc(imageSrc);

			  // Convert imageSrc to a Blob
  			const blob = await fetch(imageSrc).then(res => res.blob());
		  
			  // Create form-data body
			const formData = new FormData();
			  // Append the image to the form-data
			formData.append('file', blob, 'car-image.jpg');
			 
			  	
			const response = await Liferay.Util.fetch('https://trafficeye.ai/recognition', {
					method: 'POST',
					headers: myHeaders,
					body: formData,
					redirect: "follow"
				  });
				
			const data = await response.json();
				
			const maker = data.data.combinations[0].roadUsers[0].mmr.make.value;
			const model = data.data.combinations[0].roadUsers[0].mmr.model.value;
			const generation = data.data.combinations[0].roadUsers[0].mmr.generation.value;
			const color = data.data.combinations[0].roadUsers[0].mmr.color.value;
			const licensePlate = data.data.combinations[0].roadUsers[0].plates[0].text.value;
			const ticketsListTitle = document.getElementById('ticketsListTitle');
			ticketsListTitle.querySelector('p').textContent = `Información para el vehiculo ${maker} ${model} ${generation} color ${color} con Matrícula ${licensePlate}`;
			
			await fetchTrafficTickets(licensePlate);
			await fetchVehicleTaxes(licensePlate);
			console.log('The maker and model of the car is:', maker + " " + model);
			//let carmodelCategoryId = await asyncDetectedModelCategory(maker,model);
			await getSmartInfo(maker,model);
				// Wait for modelId to be updated
			console.log("Model Id to build the link:" + modelId);
			
			
			//sparePartsLink.querySelector('a').href = `http://localhost:8080/web/ray-service-1/spare-parts?category=${carmodelCategoryId}`;
			//ticketsList.querySelector('span').href = websiteURL + props.catalogPage + `?category=${carmodelCategoryId}`;

			registerVehicle(maker, model, licensePlate);
			};
		
		  
			 return (
			  <div className="mmr-container">
				<div className="webcam-column">
				<Webcam
				  audio={false}
				  ref={webcamRef}
				  screenshotFormat="image/jpeg"
				/>
				<br></br>
				<button onClick={capture}>Capture</button>
				</div>
				<div className="button-column">
				<h2>Vehiculo Registrado:</h2>
				{imgSrc && <img src={imgSrc} alt="captura" className="carImage"/>}
				<br></br>
				<div id="ticketsListTitle"><p></p></div>
				<div id="ticketsList">
				<h3>Multas Pendientes</h3>
				{trafficTickets.length > 0 ? (
					<ul className="tickets-list-styled">
					{trafficTickets.map((trafficTicket, index) => (
						<li key={index} className="ticket-card">
						<div className="ticket-reason">
							<h4>{trafficTicket.reasonForTrafficViolation}</h4>
						</div>
						<div className="ticket-amount">
							<span>{trafficTicket.amount} €</span>
						</div>
						<button className="pay-button" onClick={() => handlePayTicket(trafficTicket.id)}>
              			Pagar
            			</button>
						</li>
					))}
					</ul>
				) : (
					<p>No hay multas pendientes.</p>
				)}
				</div>
				<div id="taxList">
					<h3>Impuestos Pendientes</h3>
					{vehicleTaxes.length > 0 ? (
						<ul className="taxes-list-styled">
						{vehicleTaxes.map((vehicleTax, index) => (
							<li key={index} className="tax-card">
							<div className="tax-info">
								<h4>{vehicleTax.taxType.name}</h4>
								<p>Estado: <span className="tax-status">{vehicleTax.taxStatus.name}</span></p>
								<p>Fecha Limite: <span className="tax-due-date">{vehicleTax.dueDate}</span></p>
							</div>
							</li>
						))}
						</ul>
					) : (
						<p>No hay impuestos pendientes.</p>
					)}
				</div>
				<div id="smartTips">
				<h3>Consejos para este Vehiculo</h3>
					<><ReactMarkdown>{smartTips}</ReactMarkdown></>
				</div>
				</div>
				</div>
			);
		  }


export default VehiclesApiClient;
