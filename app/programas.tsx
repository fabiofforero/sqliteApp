import { useRouter } from "expo-router";
import * as SQLite from "expo-sqlite";
import { useEffect, useState } from "react";
import { Alert, Button, FlatList, StyleSheet, Text, TextInput, View } from "react-native";

const db = SQLite.openDatabaseSync("universidad.db");

export default function Programas(){

  const router = useRouter();

  const [codigo,setCodigo] = useState("");
  const [nombre,setNombre] = useState("");
  const [lista,setLista] = useState<any[]>([]);

  useEffect(()=>{

    db.execSync(`
      PRAGMA foreign_keys = ON;

      CREATE TABLE IF NOT EXISTS programas(
        codigo TEXT PRIMARY KEY,
        nombre TEXT
      );

      CREATE TABLE IF NOT EXISTS estudiantes(
        codigo TEXT PRIMARY KEY,
        nombre TEXT,
        email TEXT,
        programa_code TEXT,
        FOREIGN KEY(programa_code) REFERENCES programas(codigo)
      );
    `);

    cargar();

  },[]);

  const cargar = ()=>{
    const res = db.getAllSync("SELECT * FROM programas");
    setLista(res);
  };

  const crear = ()=>{

    if(codigo.length !== 4){
      Alert.alert("El codigo debe tener 4 caracteres");
      return;
    }

    try{

      db.runSync(
        "INSERT INTO programas(codigo,nombre) VALUES(?,?)",
        [codigo,nombre]
      );

      setCodigo("");
      setNombre("");

      cargar();

    }catch{
      Alert.alert("Programa ya existe");
    }

  };

  const eliminar = (cod:string)=>{

    const est = db.getAllSync(
      "SELECT * FROM estudiantes WHERE programa_code=?",
      [cod]
    );

    if(est.length > 0){
      Alert.alert("No se puede eliminar, tiene estudiantes");
      return;
    }

    db.runSync(
      "DELETE FROM programas WHERE codigo=?",
      [cod]
    );

    cargar();

  };

  const editar = (cod:string)=>{

    db.runSync(
      "UPDATE programas SET nombre=? WHERE codigo=?",
      [nombre,cod]
    );

    setNombre("");
    cargar();

  };

  return(

    <View style={{flex:1,padding:20}}>

      <Text>Codigo</Text>
      <TextInput
        style={styles.input}
        value={codigo}
        onChangeText={setCodigo}
      />

      <Text>Nombre</Text>
      <TextInput
        style={styles.input}
        value={nombre}
        onChangeText={setNombre}
      />

      <Button title="Crear Programa" onPress={crear}/>

      <FlatList
        data={lista}
        keyExtractor={(item)=>item.codigo}
        renderItem={({item})=>(

          <View style={styles.item}>

            <Text>{item.codigo} - {item.nombre}</Text>

            <Button
              title="Editar"
              onPress={()=>editar(item.codigo)}
            />

            <Button
              title="Eliminar"
              onPress={()=>eliminar(item.codigo)}
            />

            <Button
              title="Ver Estudiantes"
              onPress={()=>router.push({
                pathname:"/estudiantes",
                params:{programa:item.codigo}
              })}
            />

          </View>

        )}
      />

    </View>

  );

}

const styles = StyleSheet.create({
  input:{
    borderWidth:1,
    padding:8,
    marginBottom:10
  },
  item:{
    marginTop:15
  }
});