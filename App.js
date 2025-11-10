import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as MediaLibrary from "expo-media-library";
import * as ImagePicker from 'expo-image-picker';
import LensImg from "./assets/lens.png";

export default function App() {
  const [permission, requestPermission] = useCameraPermissions();
  const [hasGalleryPermission, setHasGalleryPermission] = useState(null);
  const [facing, setFacing] = useState('back');
  const [capturedImage, setCapturedImage] = useState(null);
  const [showCamera, setShowCamera] = useState(false);
  const cameraRef = useRef(null);

  useEffect(() => {
    requestGalleryPermission();
  }, []);

  const requestGalleryPermission = async () => {
    const galleryStatus = await ImagePicker.requestMediaLibraryPermissionsAsync();
    setHasGalleryPermission(galleryStatus.status === 'granted');

    if (galleryStatus.status !== 'granted') {
      Alert.alert(
        '¡Permiso denegado!',
        'Para usar esta función, esta app necesita acceso a la galería.'
      );
    }
  };

  const takePicture = async () => {
    if(!cameraRef.current) return;
    try {
      const pic = await cameraRef.current.takePictureAsync({quality: 0.8});
      setCapturedImage(pic.uri);
      setShowCamera(false);
    } catch (err){
      Alert.alert("¡Ups!", "Ocurrió un error al tomar la fotografía.");
      console.error(`Ocurrió un error al tomar una fotografía. Más detalles abajo:\n\n${err}`);
    }
  }

  const selectFromGallery = async () => {
    if(!hasGalleryPermission){
      Alert.alert("¡Permiso requerido!", "Para usar esta función, debes permitir que esta app acceda a la galería.");
      return;
    }

    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        quality: 0.8
      });
      if(!res.canceled) setCapturedImage(res.assets[0].uri);
    } catch (err){
      Alert.alert("¡Ups!", "Ocurrió un error al seleccionar la imagen.");
      console.error(`Ocurrió un error al seleccionar una imagen. Más detalles:\n\n${err}`);
    }
  }

  const toggleCamDirection = () => setFacing(current => current == "back" ? "front" : "back");

  const saveImage = () => {
    if(!capturedImage) return;
    try {
      MediaLibrary.saveToLibraryAsync(capturedImage);
      Alert.alert("¡Listo!", "La imagen se guardó en la galería.");
      setCapturedImage(null);
    } catch(err){
      console.error(`Ocurrió un error al guardar una imagen en la galería. Más detalles:\n\n${err}`);
      Alert.alert("¡Ups!", "Ocurrió un error al guardar la imagen.");
    }
  };

  if(!permission){
    return (
      <View style={styles.container}>
        <Text>En proceso...</Text>
      </View>
    );
  }

  if(!permission.granted){
    return (
      <View style={styles.container}>
        <Text style={styles.noPermHeader}>¡Permiso requerido!</Text>
        <Text style={styles.noPermText}>Para continuar, debes concederle a esta app permiso para acceder a la cámara.</Text>
        <Image source={LensImg} style={styles.noPermImg}></Image>
        <TouchableOpacity style={styles.noPermBtn} onPress={requestPermission}>
          <Text style={styles.noPermBtnTxt}>Solicitar permiso</Text>
        </TouchableOpacity>
      </View>
    )
  }

  if(showCamera){
    return (
      <View style={styles.camView}>
        <CameraView style={styles.cam} facing={facing} ref={cameraRef}></CameraView>
        <View style={styles.camBtnContainer}>
            <TouchableOpacity style={[styles.camBtn, styles.camBtnSm]}>
              <Text style={styles.camBtnIcon} onPress={() => setShowCamera(false)}>❌</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.camBtn, styles.camBtnLg]}>
              <Text style={styles.camBtnIcon} onPress={takePicture}>📸</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.camBtn, styles.camBtnSm]}>
              <Text style={styles.camBtnIcon} onPress={toggleCamDirection}>🔄️</Text>
            </TouchableOpacity>
          </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>JC's Camera</Text>
      <Text style={styles.desc}>Básicamente la aplicación de cámara, pero hecha por JC, y casi sin funciones.</Text>
      {capturedImage ? <Image source={{uri: capturedImage}} style={styles.imgDisplay}></Image> : ""}
      {capturedImage ? (<>
        <TouchableOpacity style={[styles.btn, styles.btnBlue]} onPress={saveImage}>
          <Text style={[styles.btnTxt, styles.btnTxtDark]}>💾  Guardar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.btn, styles.btnRed]} onPress={() => setCapturedImage(null)}>
          <Text style={[styles.btnTxt, styles.btnTxtDark]}>🗑️  Eliminar</Text>
        </TouchableOpacity>
        </>) : ""}
      <TouchableOpacity style={[styles.btn, styles.btnGreen]} onPress={() => setShowCamera(true)}>
        <Text style={[styles.btnTxt, styles.btnTxtDark]}>📸  Tomar fotografía</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.btn, styles.btnGreen]} onPress={selectFromGallery}>
        <Text style={[styles.btnTxt, styles.btnTxtDark]}>🖼️  Seleccionar imagen</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111',
    alignItems: 'center',
    justifyContent: 'center',
  },
  noPermHeader: {
    textAlign: "center",
    fontSize: 30,
    fontWeight: "bold",
    color: "white",
    marginBottom: 10
  },
  noPermText: {
    color: "white",
    fontSize: 18,
    textAlign: "center",
    boxSizing: "border-box",
    paddingHorizontal: 15
  },
  noPermImg: {
    width: 250,
    height: 250,
    marginVertical: 30
  },
  noPermBtn: {
    display: "block",
    width: "80%",
    backgroundColor: "#05f",
    padding: 10,
    borderRadius: 10
  },
  noPermBtnTxt: {
    textAlign: "center",
    fontSize: 18,
    fontWeight: "bold",
    color: "white"
  },
  title: {
    color: "white",
    fontSize: 30,
    fontWeight: "bold",
    marginBottom: 0,
    textAlign: "center"
  },
  desc: {
    color: "white",
    textAlign: "center",
    fontSize: 18,
    paddingHorizontal: 20,
    marginBottom: 30
  },
  btn: {
    display: "block",
    width: "70%",
    padding: 10,
    borderRadius: 10,
    marginVertical: 5
  },
  btnGreen: {
    backgroundColor: "#0a0",
  },
  btnRed: {
    backgroundColor: "#a00"
  },
  btnBlue: {
    backgroundColor: "#05f"
  },
  btnTxt: {
    textAlign: "center",
    fontSize: 18,
    fontWeight: "bold"
  },
  btnTxtDark: {
    color: "white"
  },
  imgDisplay: {
    width: 260,
    height: 260,
    borderRadius: 16,
    marginBottom: 22,
    borderWidth: 2,
    borderColor: "#d1d5db",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },

  camView: {
    flex: 1
  },
  cam: {
    flex: 1
  },
  camBtnContainer: {
    display: "flex",
    position: "absolute",
    bottom: 50,
    left: "50%",
    transform: "translate(-50%, 0)",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 15
  },
  camBtn: {
    display: "flex",
    backgroundColor: "#000a",
    justifyContent: "center",
    alignItems: "center"
  },
  camBtnLg: {
    width: 75,
    height: 75,
    borderRadius: 75,
  },
  camBtnSm: {
    width: 65,
    height: 65,
    borderRadius: 65,
  },
  camBtnIcon: {
    fontSize: 24
  }
});
