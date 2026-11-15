import React from 'react';

const FormGroup = ({ label, placeholder, value, onChange, type }) => {
    const inputType = type || (label?.toLowerCase().includes("password") ? "password" : "text");
    return (
        <div className="form-group">
            <label htmlFor={label}>{label}</label>
            <input
                value={value}
                onChange={onChange}
                type={inputType}
                id={label}
                placeholder={placeholder}
                required
            />
        </div>
    );
};

export default FormGroup;
