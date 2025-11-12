import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Image,
  TouchableOpacity,
  Alert,
} from 'react-native';

// --- Funções de Utilidade (Uteis.js) ---

/**
 * Traduz gêneros comuns para português.
 * @param {string} genero 
 * @returns {string} 
 */
function translateGenre(genero: string): string {
  const generoMap: Record<string, string> = {
    fiction: 'Ficção',
    'science fiction': 'Ficção Científica',
    fantasy: 'Fantasia',
    romance: 'Romance',
    mystery: 'Mistério',
    thriller: 'Suspense',
    horror: 'Terror',
    biography: 'Biografia',
    history: 'História',
    science: 'Ciência',
    philosophy: 'Filosofia',
    poetry: 'Poesia',
    drama: 'Drama',
    comedy: 'Comédia',
    adventure: 'Aventura',
    children: 'Infantil',
    'young adult': 'Juvenil',
    classic: 'Clássico',
    crime: 'Crime',
    nonfiction: 'Não-Ficção',
  };
  const key = genero.toLowerCase();
  return generoMap[key] || genero;
}

/**
 * Formata dados (especialmente arrays) para exibição.
 * @param {string | string[] | number | null | undefined} data 
 * @returns {string} Os dados formatados.
 */
const formatData = (data) => {
  if (!data) return 'Não disponível';

  if (Array.isArray(data)) {
    return data.join(', ');
  }

  return String(data);
};

// --- Componente Principal (BookSearch.js) ---

const BookSearch = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [books, setBooks] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);
  const [resultCount, setResultCount] = useState(0);

  // Função de busca principal
  const searchBooks = async (query) => {
    if (!query) {
      Alert.alert('Atenção', 'Campo em branco! Digite algo.');
      return;
    }

    setIsLoading(true);
    setBooks([]); // Limpa resultados anteriores
    setResultCount(0); // Zera a contagem de resultados

    try {
      const response = await fetch(
        `https://openlibrary.org/search.json?q=${encodeURIComponent(
          query
        )}&limit=24`
      );
      const data = await response.json();

      if (!data.docs || data.docs.length === 0) {
        setBooks([]);
        setResultCount(0);
      } else {
        setBooks(data.docs);
        setResultCount(data.docs.length);
      }
    } catch (error) {
      Alert.alert(
        'Erro',
        'Ocorreu um erro ao buscar os livros! Tente novamente.'
      );
      console.error('Erro na API:', error);
      setBooks([]);
      setResultCount(0);
    } finally {
      setIsLoading(false);
      setInitialLoadComplete(true);
    }
  };

  // Função para a busca inicial (simulando a busca por "Suspense" no código original)
  useEffect(() => {
    // Busca inicial ao montar o componente
    searchBooks('Suspense');
  }, []); // Array de dependências vazio para executar apenas uma vez

  // Função de renderização de cada item da lista
  const renderBookItem = ({ item }) => {
    const coverId = item.cover_i;
    const coverUrl = coverId
      ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`
      : null;

    const title = formatData(item.title) || 'Título desconhecido';
    const author = formatData(item.author_name) || 'Autor desconhecido';
    const publishYear = item.first_publish_year
      ? item.first_publish_year
      : 'Ano desconhecido';

    let subjects = [];
    if (item.subject) {
      subjects = item.subject
        .slice(0, 5)
        .map((subject) => translateGenre(subject));
    }

    return (
      <View style={styles.bookCard}>
        <View style={styles.bookCover}>
          {coverUrl ? (
            <Image
              style={styles.coverImage}
              source={{ uri: coverUrl }}
              alt={title}
            />
          ) : (
            <View style={styles.noCover}>
              <Text style={styles.noCoverText}>Capa{'\n'}indisponível</Text>
            </View>
          )}
        </View>
        <View style={styles.bookInfo}>
          <Text style={styles.bookTitle}>{title}</Text>
          <Text style={styles.bookText}>
            <Text style={styles.boldText}>Autor:</Text> {author}
          </Text>
          <Text style={styles.bookText}>
            <Text style={styles.boldText}>Publicação:</Text> {publishYear}
          </Text>
          {subjects.length > 0 && (
            <View style={styles.bookSubjects}>
              <Text style={styles.boldText}>Gêneros:</Text>
              <View style={styles.tagContainer}>
                {subjects.map((subject, index) => (
                  <Text key={index} style={styles.subjectTag}>
                    {subject}
                  </Text>
                ))}
              </View>
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Formulário de Busca */}
      <View style={styles.searchForm}>
        <TextInput
          style={styles.searchInput}
          placeholder="Digite o título, autor ou tema do livro..."
          value={searchTerm}
          onChangeText={setSearchTerm}
          onSubmitEditing={() => searchBooks(searchTerm.trim())} // Busca ao pressionar Enter
        />
        <Button
          title="Buscar 🔍"
          onPress={() => searchBooks(searchTerm.trim())}
          disabled={isLoading}
        />
      </View>

      {/* Informações/Loader/Mensagens */}
      <View style={styles.infoContainer}>
        {isLoading && <ActivityIndicator size="large" color="#0000ff" />}

        {resultCount > 0 && !isLoading && (
          <Text style={styles.resultsInfo}>
            Exibindo <Text style={styles.boldText}>{resultCount}</Text>{' '}
            resultados para: <Text style={styles.boldText}>"{books[0]?.q || searchTerm || 'Suspense'}"</Text>
          </Text>
        )}

        {initialLoadComplete && resultCount === 0 && !isLoading && (
          <View style={styles.noResults}>
            <Text style={styles.noResultsTitle}>Nenhum livro encontrado 😟</Text>
            <Text style={styles.noResultsText}>
              Tente usar termos diferentes na sua busca.
            </Text>
          </View>
        )}
      </View>

      {/* Lista de Resultados */}
      <FlatList
        data={books}
        renderItem={renderBookItem}
        keyExtractor={(item) => item.key}
        contentContainerStyle={styles.listContainer}
        numColumns={2} // Exibe em 2 colunas para uma visualização de "card"
        columnWrapperStyle={styles.row}
      />
    </SafeAreaView>
  );
};

// --- Estilos ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f8f8',
    paddingTop: 10,
  },
  searchForm: {
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  searchInput: {
    flex: 1,
    height: 40,
    borderColor: '#ccc',
    borderWidth: 1,
    paddingHorizontal: 10,
    borderRadius: 5,
    marginRight: 10,
    backgroundColor: '#fff',
  },
  infoContainer: {
    alignItems: 'center',
    padding: 10,
    minHeight: 40,
  },
  resultsInfo: {
    fontSize: 14,
    color: '#333',
    textAlign: 'center',
  },
  boldText: {
    fontWeight: 'bold',
  },
  listContainer: {
    paddingHorizontal: 5,
  },
  row: {
    justifyContent: 'space-between',
  },
  bookCard: {
    flex: 1,
    margin: 5,
    backgroundColor: '#fff',
    borderRadius: 8,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,
    minHeight: 300,
  },
  bookCover: {
    height: 150,
    backgroundColor: '#eee',
    justifyContent: 'center',
    alignItems: 'center',
  },
  coverImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  noCover: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
  },
  noCoverText: {
    textAlign: 'center',
    color: '#666',
    fontSize: 12,
  },
  bookInfo: {
    padding: 10,
    flex: 1,
  },
  bookTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#333',
  },
  bookText: {
    fontSize: 12,
    color: '#555',
    marginBottom: 3,
  },
  bookSubjects: {
    marginTop: 5,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 5,
  },
  tagContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 3,
  },
  subjectTag: {
    fontSize: 10,
    backgroundColor: '#e0eaff',
    color: '#0056b3',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 4,
    marginBottom: 4,
  },
  noResults: {
    alignItems: 'center',
    padding: 20,
  },
  noResultsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#333',
  },
  noResultsText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
});

export default BookSearch;
