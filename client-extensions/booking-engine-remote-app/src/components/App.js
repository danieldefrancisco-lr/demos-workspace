import React from 'react';
import { useEffect, useState } from "react";
import ClayTable from '@clayui/table';
import ClayLabel from '@clayui/label';
import ClayLink from '@clayui/link';
import ClayUpperToolbar from '@clayui/upper-toolbar';
import {ClaySelect} from '@clayui/form';
import {ClayCheckbox} from '@clayui/form';
import ClayDatePicker from '@clayui/date-picker';
import {ClayButtonWithIcon} from '@clayui/button';




const {Liferay, themeDisplay} = window;

// query: (r_account_accountEntryId eq '50217') or (startswith(aTA, 'XY')) or (alert eq true)
function App() {
	const [documents, setDocuments] = useState([]);
	const [q, setQ] = useState("");
	const [passengers, setPassengers] = useState("");
	const [hotel, setHotel] = useState(false);
	const [routes, setRoutes] = useState([]);
	const [selectedItem, setSelectedItem] = useState("");
	const [issueDateFrom, setIssueDateFrom] = useState("");
	const [issueDateTo, setIssueDateTo] = useState("");
	const [imageHref, setImageHref] = useState("");
	
	const pathThemeImages = Liferay.ThemeDisplay.getPathThemeImages();
	const spritemap = `${pathThemeImages}/clay/icons.svg`;
	

	const fetchRoutes = () => {
			Liferay.Util.fetch("/o/c/games")
			    .then((response) => response.json())
			    .then((data) => setRoutes(data.items));
		}

	const addSelectedItem = (itemId) => {
		Liferay.Util.fetch("/o/c/games/"+itemId)
		    .then((response) => response.json())
		    .then((data) => {
			setSelectedItem(data.id);
			setImageHref(data.image.link.href);
		});
	}
	
		useEffect(() => {
			fetchRoutes()
		}, []);
		

		
		return (
			  <div className="App">
				<div className="search-wrapper">
				<ClayUpperToolbar>
				  <ClayUpperToolbar.Item >
				  <ClaySelect aria-label="Select Label" id="account-select" value={selectedItem} onChange={(a) => addSelectedItem(a.target.value)}>
				  <ClaySelect.Option
         					 key={""}
         					 label={"Select Route"}
         					 value={""}
       					 />
				  {routes.map(item => (
        				<ClaySelect.Option
         					 key={item.id}
         					 label={item.name}
         					 value={item.id}
       					 />
    			  ))}
				  </ClaySelect>
				  </ClayUpperToolbar.Item>
				  <ClayUpperToolbar.Item >
				  <ClayUpperToolbar.Input placeholder="Tickets" type="text" name="passengers-form" id="passengers-form" value={passengers} onChange={(a) => setPassengers(a.target.value)}/>
				  </ClayUpperToolbar.Item>	
				  <ClayUpperToolbar.Item >
						<ClayDatePicker
      						onChange={setIssueDateFrom}
      						placeholder="From (yyyy-mm-dd)"
      						spritemap={spritemap}
      						value={issueDateFrom}
      						years={{
        						end: 2026,
        						start: 2024
      						}}
    					/>
					</ClayUpperToolbar.Item>
					<ClayUpperToolbar.Item >
						<ClayDatePicker
      						onChange={setIssueDateTo}
      						placeholder="To (yyyy-mm-dd)"
      						spritemap={spritemap}
      						value={issueDateTo}
      						years={{
        						end: 2026,
        						start: 2024
      						}}
    					/>
					</ClayUpperToolbar.Item>

				  <ClayUpperToolbar.Item >
				  	<ClayCheckbox checked={hotel} onChange={() => setHotel(val => !val)} label="Extra"/>
				  </ClayUpperToolbar.Item>
				  </ClayUpperToolbar> 
                    </div>
			        <ClayTable>
						<caption>Games</caption>
						<ClayTable.Head>
							<ClayTable.Row>
							<ClayTable.Cell expanded headingCell>
							{"Game"}
							</ClayTable.Cell>
							<ClayTable.Cell headingCell>{"From Date"}</ClayTable.Cell>
							<ClayTable.Cell headingCell>{"To Date"}</ClayTable.Cell>
							<ClayTable.Cell headingCell>{"Tickets"}</ClayTable.Cell>
							<ClayTable.Cell headingCell>{"Hotel"}</ClayTable.Cell>
							<ClayTable.Cell headingCell>{"Image"}</ClayTable.Cell>
							<ClayTable.Cell headingCell></ClayTable.Cell>
							</ClayTable.Row>
						</ClayTable.Head>
						<ClayTable.Body>
						
							<ClayTable.Row>
							<ClayTable.Cell headingTitle>
							{selectedItem}
							</ClayTable.Cell>
							<ClayTable.Cell>{issueDateFrom}</ClayTable.Cell>
							<ClayTable.Cell>{issueDateTo}</ClayTable.Cell>
							<ClayTable.Cell>{passengers}</ClayTable.Cell>
							{document.hotel ? (
							<ClayTable.Cell><ClayLabel displayType="danger">{"Yes"}</ClayLabel></ClayTable.Cell>
							 ) : (
							<ClayTable.Cell><ClayLabel displayType="secondary">{"No"}</ClayLabel></ClayTable.Cell>	
							 )}
							<ClayTable.Cell><img src={imageHref} alt={selectedItem} style={{ width: '200px' }}/></ClayTable.Cell>
							<ClayTable.Cell>
							<ClayButtonWithIcon
								aria-label="Buy"
								symbol="order-arrow-right"
								title="Buy"
							/>
							</ClayTable.Cell>
							</ClayTable.Row>
						</ClayTable.Body>
						</ClayTable>
			  </div>
			);
}



export default App;
