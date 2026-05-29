import React from 'react';

const SearchBar = ({ valeur, onChange, placeholder }) => {
    return (
        <div className="input-group shadow-sm" style={{ width: '320px' }}>
            <span className="input-group-text bg-white border-end-0 text-muted">
                🔍
            </span>
            <input 
                type="text" 
                className="form-control border-start-0 py-2 bg-white" 
                placeholder={placeholder || "Rechercher..."}
                value={valeur}
                onChange={(e) => onChange(e.target.value)}
                style={{ fontSize: '13.5px', boxShadow: 'none' }}
            />
        </div>
    );
};

export default SearchBar;