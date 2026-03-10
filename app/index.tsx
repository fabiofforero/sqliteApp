import { useRouter } from "expo-router";
import { Button, StyleSheet, Text, View } from "react-native";

export default function Index() {

  const router = useRouter();

  return (
    <View style={styles.container}>

      <Text style={styles.title}>Sistema Academico</Text>

      <Button
        title="Gestionar Programas"
        onPress={() => router.push("/programas")}
      />

      <View style={{ height: 20 }} />

      <Button
        title="Buscar Curso"
        onPress={() => router.push("/estudiantes")}
      />

    </View>
  );
}

const styles = StyleSheet.create({
  container:{
    flex:1,
    justifyContent:"center",
    padding:20
  },
  title:{
    fontSize:24,
    textAlign:"center",
    marginBottom:40
  }
});