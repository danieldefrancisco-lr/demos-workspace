import React from 'react';
import ImageGallery from "react-image-gallery";
import "react-image-gallery/styles/css/image-gallery.css";
import { useEffect, useState } from "react";


const {Liferay, themeDisplay} = window;

function AppGallery(props)  {
const [images, setImages] = useState([]);

// /o/headless-delivery/v1.0/asset-libraries/45029/documents

const fetchImages = () => {
	Liferay.Util.fetch("/o/headless-delivery/v1.0/asset-libraries/"+props.assetLibraryId+"/documents")
	    .then((response) => response.json())
	    .then((data)=> {
		const newImages = [...images]; // Crea una copia del array existente
		data.items.forEach((element) => {
			newImages.push({
				original: element.adaptedImages[0].contentUrl,
				thumbnail: element.adaptedImages[1].contentUrl
			})
				console.log(element);	
		});
		setImages(newImages); // Actualiza el estado con el nuevo array
	});
}

		useEffect(() => {
			fetchImages()
		}, []);

/*
const images = [
	{
	  original: "https://picsum.photos/id/1018/1000/600/",
	  thumbnail: "https://picsum.photos/id/1018/250/150/",
	},
	{
	  original: "https://picsum.photos/id/1015/1000/600/",
	  thumbnail: "https://picsum.photos/id/1015/250/150/",
	},
	{
	  original: "https://picsum.photos/id/1019/1000/600/",
	  thumbnail: "https://picsum.photos/id/1019/250/150/",
	},
  ];
*/


	return (
		<ImageGallery items={images} />
	  );
}



export default AppGallery;
