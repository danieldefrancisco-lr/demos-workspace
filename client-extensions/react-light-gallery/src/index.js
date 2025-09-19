import React from 'react';
import ReactDOM from 'react-dom';
import ReactLightGallery from './components/ReactLightGallery';
import './common/styles/index.scss';

class WebComponent extends HTMLElement {
	connectedCallback() {
		const assetLibraryId=this.getAttribute("assetLibraryId");
		const layout=this.getAttribute("layout");
		ReactDOM.render(
			<ReactLightGallery assetLibraryId={assetLibraryId} layout={layout}/>,
			this
		);
	}
}
const ELEMENT_ID = 'react-light-gallery';
if (!customElements.get(ELEMENT_ID)) {
	customElements.define(ELEMENT_ID, WebComponent);
}