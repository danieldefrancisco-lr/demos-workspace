import { useState } from "react";

import { RowsPhotoAlbum } from "react-photo-album";
import "react-photo-album/rows.css";

import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";

// import optional lightbox plugins
import Fullscreen from "yet-another-react-lightbox/plugins/fullscreen";
import Slideshow from "yet-another-react-lightbox/plugins/slideshow";
import Thumbnails from "yet-another-react-lightbox/plugins/thumbnails";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/plugins/thumbnails.css";

const {Liferay, themeDisplay} = window;

function ReactLightGallery(props)  {

const [images, setImages] = useState([]);
const [loading, setLoading] = useState(true);
const [index, setIndex] = useState(-1);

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
      <RowsPhotoAlbum photos={photos} targetRowHeight={150} onClick={({ index }) => setIndex(index)} />

      <Lightbox
        slides={photos}
        open={index >= 0}
        index={index}
        close={() => setIndex(-1)}
        // enable optional lightbox plugins
        plugins={[Fullscreen, Slideshow, Thumbnails, Zoom]}
      />
    </>
	  );
}

export default ReactLightGallery;
