pipeline {
    agent any
    stages {
        stage('Checkout') { steps { checkout scm } }
        stage('Backend') {
            steps { dir('backend') { sh 'mvn -B clean verify' } }
        }
        stage('Frontend') {
            steps {
                dir('frontend') {
                    sh 'npm ci'
                    sh 'npm run lint'
                    sh 'npm run test----run'
                    sh 'npm run build'
                }
            }
        }
    }
    post {
        success {
            archiveArtifacts artifacts: 'backend/target/*.jar, frontend/dist/**', fingerprint:
                true
        }
    }
}
