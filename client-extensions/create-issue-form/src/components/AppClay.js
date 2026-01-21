
import React from 'react';
import { useEffect, useState } from "react";
import {ClaySelect} from '@clayui/form';
import ClayForm, {ClayInput} from '@clayui/form';
import ClaySlider from '@clayui/slider';
import ClayButton from '@clayui/button';
import Slider from '@mui/material/Slider';



const {Liferay, themeDisplay} = window;


function AppClay(props) {
	const [issueTitle, setIssueTitle] = useState("");
	const [issueType, setIssueType] = useState("");
	const [issueTypes, setIssueTypes] = useState([]); // Array para las opciones del Issue Type
	const [description, setDescription] = useState("");
	const [issueAddress, setIssueAddress] = useState("");
	const [email, setEmail] = useState("");
	const [message, setMessage] = useState("");
	const [fileName, setFileName] = useState("");
	const [postImage, setPostImage] = useState({
		myFile: "",
	});

	
	const pathThemeImages = Liferay.ThemeDisplay.getPathThemeImages();
	const spritemap = `${pathThemeImages}/clay/icons.svg`;

	function generateUniqueCode() {
		// Get current timestamp
		const timestamp = new Date().getTime().toString(36).substring(2, 8).toUpperCase();
	
		return '00' + timestamp;
	}
	
	  function getBase64NoMetadata(file) {
		return new Promise((resolve, reject) => {
		  const reader = new FileReader();
		  reader.readAsDataURL(file);
		  reader.onload = () => {
			let encoded = reader.result.toString().replace(/^data:(.*,)?/, '');
			if ((encoded.length % 4) > 0) {
			  encoded += '='.repeat(4 - (encoded.length % 4));
			}
			resolve(encoded);
		  };
		  reader.onerror = error => reject(error);
		});
	  }


	  const handleFileUpload = async (e) => {
		const file = e.target.files[0];
		const uploadedfileName = file.name;
		console.log("Uploaded File Name:", uploadedfileName);
		setFileName(uploadedfileName);
		const base64 = await getBase64NoMetadata(file);
		setPostImage({ ...postImage, myFile: base64 });
	  };


	let handleSubmit = async (e) => {
		e.preventDefault();
		alert("Creating product");
		try {
		let res = await Liferay.Util.fetch("/o/c/installationissues", {
			body: JSON.stringify({
				issueTitle: issueTitle,
				issueDescription: description,
				issueStatus: {key: "Notified",name: "Notificado"},
				issueType: {key: issueType},
				issueAddress: issueAddress,
				externalReferenceCode: "ERC-"+generateUniqueCode(),
				issuePicture: {externalReferenceCode: "IMAGE-FROM-REACT"+generateUniqueCode(), name:fileName, fileBase64: postImage.myFile},
				issueDate: new Date().toISOString()
			  }),
			method: 'POST',
			headers: [
				['Content-type', 'application/json'],
				['Accept', 'application/json']
			],
		})
		let resJson = await res.json();
      			if (res.status === 200) {
        			setMessage("Issue created successfully");
     			 } else {
       				 setMessage("Some error occured");
    		  }
    } catch (err) {
      console.log(err);
    }
  };

		
	
const fetchIssueTypes = () => {
    Liferay.Util.fetch("/o/headless-admin-list-type/v1.0/list-type-definitions?filter=name%20eq%20%27Installation%20Issue%20Type%27")
        .then((response) => response.json())
        .then((data) => {
            let availableIssueTypes = [];
            if (data && data.items && data.items[0].listTypeEntries) {
                 data.items[0].listTypeEntries.forEach((element) => {
                    availableIssueTypes.push(element);
                });
            }

            setIssueTypes(availableIssueTypes);
            console.log(availableIssueTypes);
        })
        .catch((error) => {
            // Manejo de errores en caso de que la petición falle.
            console.error("Error al obtener los tipos de problema:", error);
        });
}

useEffect(() => {
    fetchIssueTypes();
}, []);

		
		return (
					<div class="form-group-autofit">
		<ClayForm id="create-product-form" onSubmit={handleSubmit}>
			<ClayForm.Group className="form-group-sm">
			<ClayInput.Group>
				<ClayInput.GroupItem>
				<label htmlFor="issueTitle">Issue Title</label>
				<ClayInput 
					id="issueTitle" 
					placeholder="Issue Title" 
					type="text" 
					onChange={(e) => setIssueTitle(e.target.value)}>
				</ClayInput>
				</ClayInput.GroupItem>
				<ClayInput.GroupItem>
				<label htmlFor="issueType">Issue Type</label>
				<ClaySelect 
					aria-label="Issue Type" 
					id="issueType"
					onChange={(e) => setIssueType(e.target.value)}>
					{
					issueTypes.map((opts)=>
						<ClaySelect.Option
						key={opts.key}
						label={opts.name}
						value={opts.key}
						/>
					)
					}
				</ClaySelect>
				</ClayInput.GroupItem>
			</ClayInput.Group>
			</ClayForm.Group>
			
			<ClayForm.Group className="form-group-sm">
			<label htmlFor="description">Description</label>
			<ClayInput
				component="textarea"
				id="description"
				placeholder="Insert your description here"
				type="text"
				onChange={(e) => setDescription(e.target.value)}
			/>
			</ClayForm.Group>

			<ClayForm.Group className="form-group-sm">
			<label htmlFor="issueAddress">Issue Address</label>
			<ClayInput 
				id="issueAddress" 
				placeholder="Issue Address" 
				type="text"
				onChange={(e) => setIssueAddress(e.target.value)}>
			</ClayInput>
			</ClayForm.Group>

			<ClayForm.Group className="form-group-sm">
			<label htmlFor="email">Email</label>
			<ClayInput 
				id="email" 
				placeholder="email" 
				type="text"
				onChange={(e) => setEmail(e.target.value)}>
			</ClayInput>
			</ClayForm.Group>

			<ClayForm.Group className="form-group-sm">
			<label htmlFor="postImage">Picture</label>
			<ClayInput 
				id="postImage" 
				placeholder="postImage" 
				type="file" 
				accept="image/*"
				capture="environment" 
				onChange={(e) => handleFileUpload(e)}>
			</ClayInput>
			</ClayForm.Group>
			
			<ClayButton form="create-product-form" type="submit">
			{Liferay.Language.get('create')}
			</ClayButton>
		</ClayForm>
		</div>
			);
}



export default AppClay;
