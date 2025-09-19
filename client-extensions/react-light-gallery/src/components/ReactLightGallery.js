import { useEffect, useState } from "react";
import React from 'react';
import { RowsPhotoAlbum, ColumnsPhotoAlbum, MasonryPhotoAlbum } from "react-photo-album";
import "react-photo-album/rows.css";


const {Liferay, themeDisplay} = window;

function ReactLightGallery(props)  {

const [images, setImages] = useState([]);
const [loading, setLoading] = useState(true);

/*
images.push({
	src: "/documents/d/asset-library-45029/online-casino-slot-machine-on-smartphone",
	width: 2000, 
	height: 1500
})
*/
// /o/headless-delivery/v1.0/asset-libraries/45029/documents

const fetchImages = () => {
    Liferay.Util.fetch("/o/headless-delivery/v1.0/asset-libraries/"+props.assetLibraryId+"/documents")
      .then((response) => response.json())
      .then((data) => {
        const newImages = [...images]; // Crea una copia del array existente
        data.items.forEach((element) => {
          newImages.push({
            src: element.adaptedImages[0].contentUrl,
            width: 800,
            height: 600
          });
          console.log(element);
        });
        setImages(newImages); // Actualiza el estado con el nuevo array
      });
  };

		useEffect(() => {
			fetchImages()
		}, []);


	return (
		<>
      {props.layout === 'row' ? (
        <RowsPhotoAlbum photos={images} />
      ) : props.layout === 'column' ? (
        <ColumnsPhotoAlbum photos={images} />
      ) : (
        // Puedes renderizar un componente por defecto o null si layout no coincide
        <RowsPhotoAlbum  photos={images} /> // Por ejemplo, renderizar RowsPhotoAlbum por defecto
        // o null
      )}
    </>
	  );
}





export default ReactLightGallery;
