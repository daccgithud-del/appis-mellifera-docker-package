package com.apismellifera.service;

import com.apismellifera.entity.Rol;
import com.apismellifera.repository.RolRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class RolService {
    private static final Logger logger = LoggerFactory.getLogger(RolService.class);

    @Autowired
    private RolRepository rolRepository;
    

    public boolean addUser(Rol rol) {
        if (rol != null) {
            this.rolRepository.save(rol);
            return true;
        }
        return false;
    }

    public boolean deleteUser(Long rolId) {
        Rol userQuery = this.rolRepository.findRolById(rolId);
        if (userQuery != null) {
            this.rolRepository.deleteById(rolId);
            return true;
        }
        return false;
    }

    public Rol getUser(Long id) {
        return this.rolRepository.findRolById(id);
    }

    public boolean updateUser(Rol rol) {
        if (rol != null) {
            Long idQuery = rol.getId();
            Rol userQuery = this.rolRepository.findRolById(idQuery);
            if (userQuery != null) {
                this.rolRepository.save(rol);
                return true;
            }

        }
        return false;
    }
}
