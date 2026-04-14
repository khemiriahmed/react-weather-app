import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Button, Form } from "react-bootstrap";
import styles from "./SearchBar.module.scss";
import { Autocomplete, TextField } from "@mui/material";
import { resetData, setData } from "../../features/weather/WeatherSlice";
import PositionSvg from "../Svgs/PositionSvg";
export const SearchBar = () => {
  const GEO_API_KEY = process.env.REACT_APP_GEO_API_KEY;
  const WEATHER_API_KEY = process.env.REACT_APP_WEATHER_API_KEY;
  const dispatch = useDispatch([]);

  const [geoLocation, setGeoLocation] = useState(undefined);
  const [isCurrentLocation, setCurrentLocation] = useState(false);
  const [cities, setCities] = useState([]);
  const [unity, setUnity] = useState("metric");

  const getGeoLocation = () => {
    navigator.geolocation.getCurrentPosition((position) => {
      setCurrentLocation(true);
      setGeoLocation(
        {
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        },
        // () =>(positionError) =>{
        //     console.log(positionError)
        // }
      );
    });
  };

  //  const hasGeoLocation = () =>{

  //   return navigator.geoLocation
  // }

  useEffect(() => {
    getGeoLocation();
  }, []);

  useEffect(() => {
    getData();
  }, [geoLocation]);

  const handleInputChange = (e) => {
    const { value } = e.currentTarget;
    if (!value) {
      setCities([]);
      return;
    }

    fetch(
      `https://api.geoapify.com/v1/geocode/autocomplete?text=${value}&type=city&format=json&apiKey=${GEO_API_KEY}`,
    )
      .then((response) => response.json())
      .then((json) =>
        setCities(
          json.results.map((data) => {
            const { lat, lon, city, country, formatted } = data;
            return { lat, lon, city, country, formatted };
          }),
        ),
      )

      .catch((err) => console.log(err));
  };

  const getData = () => {
    if (geoLocation) {
      fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${geoLocation.lat}&units=${unity}&lon=${geoLocation.lon}&appid=${WEATHER_API_KEY}`,
      )
        .then((response) => response.json())
        .then((json) => {
          const { clouds, main, name, sys, weather, wind } = json;
          dispatch(setData({ clouds, main, name, sys, weather, wind }));
        });
    }
  };

  const handleAutoCompleteSelect = (e, value) => {
    if (value != null) {
      const { lon, lat } = value;
      setCurrentLocation(false);
      setGeoLocation({
        lat,
        lon,
      });
    } else {
      dispatch(resetData());
    }
  };
  return (
    <>
      <Form>
        <Form.Group className={styles.searchContainer}>
          <Autocomplete
            className={styles.searchInput}
            getOptionLabel={(option) => option.formatted}
            onChange={handleAutoCompleteSelect}
            options={cities}
            clearOnBlur={false}
            renderInput={(params) => (
              <TextField
                onChange={handleInputChange}
                {...params}
                label={"enter your city"}
              />
            )}
          />

          <Button
            disabled={geoLocation === undefined || isCurrentLocation === true}
            onClick={() => getGeoLocation()}
            variant="primary"
          >
            <PositionSvg></PositionSvg>
          </Button>
        </Form.Group>
      </Form>
    </>
  );
};

// import { useState } from 'react';
// import { useDispatch } from 'react-redux';
// import {Button, Form} from "react-bootstrap";
//  import styles from  './SearchBar.module.scss'
// import { Autocomplete,TextField } from "@mui/material";
// import {resetData, setData} from "../../features/weather/WeatherSlice";
// export const SearchBar = () => {

//     const GEO_API_KEY = process.env.REACT_APP_GEO_API_KEY
//     const WEATHER_API_KEY = process.env.REACT_APP_WEATHER_API_KEY
//     const dispatch = useDispatch([])

//     const[cities,setCities] = useState([])
//     const[unity,setUnity] = useState('metric')
//     const handleInputChange = (e) => {
//       const {value} = e.currentTarget

//             if (!value) {
//              setCities([]);
//             return;
//   }
//         fetch(`https://api.geoapify.com/v1/geocode/autocomplete?text=${value}&type=city&format=json&apiKey=${GEO_API_KEY}`)
//         .then(response=>response.json())
//         .then(json=>setCities(json.results.map(data => {
//             const{lat,lon,city,country,formatted}=data
//             return {lat,lon,city,country,formatted}

//         })))

//           .catch(err => console.log(err));

//     }
//     const handleAutoCompleteSelect = (e,value) => {

//         if(value !=null){

//  const{lon,lat} = (value)
//           fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&units=${unity}&lon=${lon}&appid=${WEATHER_API_KEY}`)
//         .then(response=>response.json())
//         .then(json=>{
//             const {clouds,main,name,sys,weather,wind} = json
//             dispatch(setData({clouds,main,name,sys,weather,wind}))
//         }
//         )
//         }
//         else{
//             dispatch(resetData())
//         }

//     }
//     return (
//         <>
//             <Form>
//                  <Form.Group className={styles.searchContainer}>
//                     <Autocomplete className={styles.searchInput}
//                     getOptionLabel={(option) => option.formatted}

//                      onChange={handleAutoCompleteSelect}
//                      options={cities}
//                      clearOnBlur={false}
//                      renderInput={(params)=> <TextField onChange={handleInputChange} {...params} label={'enter your city'}
//                       />}/>

//                     <Button size={'sm'} variant='primary'>Search</Button>
//                 </Form.Group>
//             </Form>
//         </>
//     )
// }
