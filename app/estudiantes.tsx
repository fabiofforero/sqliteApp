import { useLocalSearchParams, useRouter } from "expo-router";
import * as SQLite from "expo-sqlite";
import { useEffect, useState } from "react";
import { Alert, Button, FlatList, StyleSheet, Text, TextInput, View } from "react-native";

const db = SQLite.openDatabaseSync("universidad.db");

export default function Estudiantes(){

  const router = useRouter();
  const params = useLocalSearchParams();

  const programa = Array.isArray(params.programa)
    ? params.programa[0]
    : params.programa;

  const [busqueda,setBusqueda] = useState("");
  const [programas,setProgramas] = useState<any[]>([]);

  const [codigo,setCodigo] = useState("");
  const [nombre,setNombre] = useState("");
  const [email,setEmail] = useState("");
  const [lista,setLista] = useState<any[]>([]);

  useEffect(()=>{

    if(programa){
      cargarEstudiantes();
    }

  },[programa]);

  const buscarPrograma = ()=>{

    const res = db.getAllSync(
      "SELECT * FROM programas WHERE codigo LIKE ? OR nombre LIKE ?",
      [`%${busqueda}%`,`%${busqueda}%`]
    );

    setProgramas(res);

  };

  const cargarEstudiantes = ()=>{

    const res = db.getAllSync(
      "SELECT * FROM estudiantes WHERE programa_code=?",
      [programa]
    );

    setLista(res);

  };

  const crear = ()=>{

    if(codigo.length !== 4){
      Alert.alert("Codigo estudiante debe tener 4 caracteres");
      return;
    }

    try{

      db.runSync(
        "INSERT INTO estudiantes(codigo,nombre,email,programa_code) VALUES(?,?,?,?)",
        [codigo,nombre,email,programa]
      );

      setCodigo("");
      setNombre("");
      setEmail("");

      cargarEstudiantes();

    }catch{
      Alert.alert("Estudiante ya existe");
    }

  };

  const eliminar = (cod:string)=>{

    db.runSync(
      "DELETE FROM estudiantes WHERE codigo=?",
      [cod]
    );

    cargarEstudiantes();

  };

  const editar = (cod:string)=>{

    db.runSync(
      "UPDATE estudiantes SET nombre=?,email=? WHERE codigo=?",
      [nombre,email,cod]
    );

    setNombre("");
    setEmail("");

    cargarEstudiantes();

  };

  return(

    <View style={{flex:1,padding:20}}>

      {!programa && (
        <>
          <Text>Buscar programa por codigo o nombre</Text>

          <TextInput
            style={styles.input}
            value={busqueda}
            onChangeText={setBusqueda}
          />

          <Button title="Buscar" onPress={buscarPrograma}/>

          <FlatList
            data={programas}
            keyExtractor={(item)=>item.codigo}
            renderItem={({item})=>(

              <View style={styles.item}>

                <Text>{item.codigo} - {item.nombre}</Text>

                <Button
                  title="Gestionar estudiantes"
                  onPress={()=>router.push({
                    pathname:"/estudiantes",
                    params:{programa:item.codigo}
                  })}
                />

              </View>

            )}
          />
        </>
      )}

      {programa && (
        <>
          <Text style={styles.titulo}>
            Programa: {programa}
          </Text>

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

          <Text>Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
          />

          <Button
            title="Agregar Estudiante"
            onPress={crear}
          />

          <FlatList
            data={lista}
            keyExtractor={(item)=>item.codigo}
            renderItem={({item})=>(

              <View style={styles.item}>

                <Text>
                  {item.codigo} - {item.nombre} - {item.email}
                </Text>

                <Button
                  title="Editar"
                  onPress={()=>editar(item.codigo)}
                />

                <Button
                  title="Eliminar"
                  onPress={()=>eliminar(item.codigo)}
                />

              </View>

            )}
          />

        </>
      )}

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
  },

  titulo:{
    fontSize:20,
    marginBottom:10
  }

});