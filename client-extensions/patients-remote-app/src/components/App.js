import React from 'react';
import { useEffect, useState } from "react";
import ClayTable from '@clayui/table';
import ClayLabel from '@clayui/label';
import ClayLink from '@clayui/link';
import ClayIcon from '@clayui/icon';
import ClayUpperToolbar from '@clayui/upper-toolbar';
import {ClaySelect} from '@clayui/form';
import {ClayCheckbox} from '@clayui/form';
import ClayDatePicker from '@clayui/date-picker';



const {Liferay, themeDisplay} = window;

function App() {
	const [patients, setPatients] = useState([]);
	const [q, setQ] = useState("");
	const [firstName, setFirstName] = useState("");
	const [lastName, setLastName] = useState("");
	const [nationalId, setNationalId] = useState("");
	const [isActive, setIsActive] = useState(true);
	const [birthdateFrom, setBirthdateFrom] = useState("");
	
	const pathThemeImages = Liferay.ThemeDisplay.getPathThemeImages();
	const spritemap = `${pathThemeImages}/clay/icons.svg`;
	

	const fetchDocuments = () => {
		let url = "/o/c/patients";
		let queryFilter = "";
		if (firstName.length !== 0) {
			let ataFilter = "(startswith(firstName,'"+firstName+"'))";
			if (queryFilter.length !== 0) {
				queryFilter = queryFilter + " and ";
			}
			queryFilter = queryFilter + ataFilter;
		}

		if (lastName.length !== 0) {
			let lastFilter = "(startswith(lastName,'"+lastName+"'))";
			if (queryFilter.length !== 0) {
				queryFilter = queryFilter + " and ";
			}
			queryFilter = queryFilter + lastFilter;
		}

		if (isActive) {
			if (queryFilter.length !== 0) {
				queryFilter = queryFilter + " and ";
			}
			queryFilter = queryFilter + "(active eq "+isActive+")";
		}

		if (birthdateFrom) {
			if (queryFilter.length !== 0) {
				queryFilter = queryFilter + " and ";
			}
			queryFilter = queryFilter + "(dateOfBirth gt "+birthdateFrom+")";
		}
		
		if (q.length !== 0) {
			url = url + "?search="+q;
			if (queryFilter.length !== 0) {
				url = url + "&filter="+queryFilter;
			}
		} else {
			if (queryFilter.length !== 0) {
				url = url + "?filter="+queryFilter;
			}
		}
		
		
		Liferay.Util.fetch(url)
		    .then((response) => response.json())
		    .then((data) => setPatients(data.items));
		}


		useEffect(() => {
			fetchDocuments()
		}, [q,firstName,lastName,isActive,birthdateFrom]);

		
		return (
			  <div className="App">
				<div className="search-wrapper">
				<ClayUpperToolbar>
				<ClayUpperToolbar.Item className="text-left" expand>
        			<label className="component-title">{"Patients"}</label>
      			</ClayUpperToolbar.Item>
				  <ClayUpperToolbar.Input placeholder="National Id..." type="search" name="search-form" id="search-form" value={q} onChange={(e) => setQ(e.target.value)}/>
				  <ClayUpperToolbar.Input placeholder="First Name..." type="text" name="first-form" id="first-form" value={firstName} onChange={(a) => setFirstName(a.target.value)}/>
				  <ClayUpperToolbar.Input placeholder="Last Name..." type="text" name="last-form" id="last-form" value={lastName} onChange={(a) => setLastName(a.target.value)}/>
				  <ClayUpperToolbar.Item >
				  </ClayUpperToolbar.Item>
				  <ClayUpperToolbar.Item >
						<ClayDatePicker
      						onChange={setBirthdateFrom}
      						placeholder="YYYY-MM-DD"
      						spritemap={spritemap}
      						value={birthdateFrom}
      						years={{
        						end: 2025,
        						start: 1950
      						}}
    					/>
					</ClayUpperToolbar.Item>

				  <ClayUpperToolbar.Item >
				  	<ClayCheckbox checked={isActive} onChange={() => setIsActive(val => !val)} label="Active"/>
				  </ClayUpperToolbar.Item>
				  </ClayUpperToolbar> 
                    </div>
			        <ClayTable>
						<caption>Patients</caption>
						<ClayTable.Head>
							<ClayTable.Row>
							<ClayTable.Cell expanded headingCell>
							{"Last Name"}
							</ClayTable.Cell>
							<ClayTable.Cell headingCell>{"First Name"}</ClayTable.Cell>
							<ClayTable.Cell headingCell>{"Date of Birth"}</ClayTable.Cell>
							<ClayTable.Cell headingCell>{"National ID"}</ClayTable.Cell>
							<ClayTable.Cell headingCell>{"Active"}</ClayTable.Cell>
							<ClayTable.Cell headingCell>{"Photo"}</ClayTable.Cell>
							</ClayTable.Row>
						</ClayTable.Head>
						<ClayTable.Body>
						{patients.map((document) => (	
							<ClayTable.Row>
							<ClayTable.Cell headingTitle>
							{document.lastName}
							</ClayTable.Cell>
							<ClayTable.Cell>{document.firstName}</ClayTable.Cell>
							<ClayTable.Cell>{document.dateOfBirth}</ClayTable.Cell>
							<ClayTable.Cell>{document.nationalId}</ClayTable.Cell>
							{document.active ? (
							<ClayTable.Cell><ClayLabel displayType="danger">{"Yes"}</ClayLabel></ClayTable.Cell>
							 ) : (
							<ClayTable.Cell><ClayLabel displayType="secondary">{"No"}</ClayLabel></ClayTable.Cell>	
							 )}
							<ClayTable.Cell><img src={document.photo.link.href} style={{ width: '100px' }}/></ClayTable.Cell>
							</ClayTable.Row>
						 ))}
						</ClayTable.Body>
						</ClayTable>
			  </div>
			);
}



export default App;
