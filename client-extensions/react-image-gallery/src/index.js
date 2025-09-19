import React from 'react';
import ReactDOM from 'react-dom';
import AppGallery from './components/AppGallery';
import './common/styles/index.scss';

class WebComponent extends HTMLElement {
	connectedCallback() {
		const assetLibraryId=this.getAttribute("assetLibraryId");
		ReactDOM.render(
			<AppGallery assetLibraryId={assetLibraryId} />,
			this
		);
	}
}
const ELEMENT_ID = 'react-image-gallery';
if (!customElements.get(ELEMENT_ID)) {
	customElements.define(ELEMENT_ID, WebComponent);
}